import { useEffect, useRef, useState } from "react";
import { useCouleur } from "@/lib/couleurImage";
import { IoPlay, IoPlayForward, IoSaveOutline, IoInformationCircleOutline, IoEllipsisHorizontal, IoCloudUploadOutline, IoStorefrontOutline, IoGameControllerOutline, IoImagesOutline, IoAdd, IoLibraryOutline, IoClose } from "react-icons/io5";
import { pf, playTime, ago, PLATFORMS } from "@/lib/arcade";
import { pressMenu, showMenu } from "@/components/atelier/ContextMenu";
import GameBox, { Cartridge, KJ } from "@/components/atelier/ArcadeCart";
import "./arcadeSwitch.css";

// L'Arcade de Nexus OS, façon console de salon (repris de l'essai Nexus OS, sur les jeux de la Station) :
// l'accueil (l'image de fond du jeu choisi, ses actions, la rangée de boîtes, les icônes), les consoles, l'album, le meuble.
const isWish = (g) => !g.ready && g.kind === "wish";
const hueOf = (s = "") => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const shotOf = (g) => g.prefs?.shots?.auto;
export const heroOf = (g) => g?.prefs?.hero || "";
const SLOT = (k) => (k === "auto" ? "AUTO (EN QUITTANT)" : `EMPLACEMENT ${k}`);
const plus = (menu) => (e) => { const b = menu(); showMenu(e.clientX, e.clientY, b.entries, b.title); };

// les actions d'un jeu (accueil, meuble)
function Actes({ g, onPlay, onCard, onSaves, onFile, menu, court }) {
  const sh = shotOf(g);
  return (
    <span className="sw-acts">
      {isWish(g) ? <button className="sw-b main" onClick={() => onFile(g)}><IoCloudUploadOutline size={18} />Ajouter mon fichier</button>
        : sh ? <><button className="sw-b main" onClick={() => onPlay(g, "auto")} data-testid="sw-reprendre"><IoPlayForward size={18} />Reprendre</button>{!court && <button className="sw-b" onClick={() => onPlay(g)}><IoPlay size={16} />Nouvelle partie</button>}</>
          : <button className="sw-b main" onClick={() => onPlay(g)} data-testid="sw-jouer"><IoPlay size={16} />Jouer</button>}
      {!isWish(g) && !court && <button className="sw-b ic" onClick={() => onSaves(g)} title="Sauvegardes" aria-label="Sauvegardes"><IoSaveOutline size={18} /></button>}
      <button className={"sw-b" + (court ? "" : " ic")} onClick={() => onCard(g)} title="Fiche du jeu" aria-label="Fiche du jeu"><IoInformationCircleOutline size={18} />{court && "Fiche"}</button>
      {!court && <button className="sw-b ic" onClick={plus(menu(g))} title="Plus d'actions" aria-label="Plus d'actions"><IoEllipsisHorizontal size={18} /></button>}
    </span>
  );
}

// 29 déc. (Brichel : « le menu est bizarrement en milieu de page, un Shop en couleur alors que je ne suis pas dessus ») :
// des onglets toujours en haut, sur toutes les pages ; seul celui où l'on est s'allume
const ONGLETS = [["accueil", "Accueil", IoPlayForward], ["ludo", "Ludothèque", IoLibraryOutline], ["shop", "Shop", IoStorefrontOutline], ["consoles", "Consoles", IoGameControllerOutline], ["album", "Album", IoImagesOutline]];
export function ArcadeOnglets({ page, onPage }) {
  return (<nav className="sw-ong" aria-label="Arcade">{ONGLETS.map(([k, l, I]) => <button key={k} className={page === k ? "on" : ""} aria-current={page === k ? "page" : undefined} onClick={() => onPage(k)} data-testid={`sw-ico-${k}`}><I size={21} /><span>{l}</span></button>)}</nav>);
}

export function ArcadeAccueil({ all, onPlay, onCard, onSaves, onFile, menuFor, onPage, onAdd, onLib, pseudo = "" }) {
  const L = [...all].sort((a, b) => (b.last_played_at || "").localeCompare(a.last_played_at || "") || (b.added_at || "").localeCompare(a.added_at || ""));
  const [sel, setSel] = useState(0); const i = Math.min(sel, Math.max(0, L.length - 1)); const g = L[i];
  const [h, setH] = useState(() => new Date()); useEffect(() => { const t = setInterval(() => setH(new Date()), 20000); return () => clearInterval(t); }, []);
  const row = useRef(null);
  const key = (e) => { if (e.key === "ArrowRight") { e.preventDefault(); setSel(Math.min(L.length - 1, i + 1)); } else if (e.key === "ArrowLeft") { e.preventDefault(); setSel(Math.max(0, i - 1)); } else if (e.key === "Enter" && g) onPlay(g, shotOf(g) ? "auto" : null); };
  useEffect(() => { const el = row.current?.children[i]; if (el && row.current) row.current.scrollTo({ left: el.offsetLeft - row.current.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" }); }, [i]);
  const p = g ? pf(g.platform) : null; const fond = g ? heroOf(g) || g.cover : "";
  const teinte = useCouleur(g ? g.cover || heroOf(g) : ""); // le fond prend la couleur du jeu choisi
  return (
    <div className="sw-zone" data-testid="arcade-accueil" style={{ "--gc": teinte || (p ? p.color : "transparent") }}>
      <div className="sw-hero" aria-hidden="true">
        {g && (fond ? <i key={g.id} className={"sw-h-img" + (heroOf(g) ? "" : " faible")} style={{ backgroundImage: `url("${fond}")` }} />
          : <i key={g.id} className="sw-h-gen" style={{ "--pc": p.color }}><b>{KJ[p.k] || "遊"}</b></i>)}
      </div>
      <header className="sw-top"><span className="sw-me" title={pseudo}>{(pseudo || "N")[0].toUpperCase()}</span><span className="sp" /><span className="sw-time">{String(h.getHours()).padStart(2, "0")}:{String(h.getMinutes()).padStart(2, "0")}</span></header>
      {L.length ? <>
        <div className={"sw-cur" + (shotOf(g)?.img ? " a-ecran" : "")} key={g.id}>
          {shotOf(g)?.img && <button className="sw-ecran" onClick={() => onPlay(g, "auto")} aria-label={"Reprendre " + g.title} style={{ backgroundImage: `url("${shotOf(g).img}")` }} data-testid="sw-ecran"><i><IoPlayForward size={22} /></i></button>}
          <div className="sw-cur-t">
          <b>{g.title}</b>
          <small className="mono"><span className="ar-pill" style={{ "--pc": p.color }}>{p.short}</span>{isWish(g) ? "FICHIER À AJOUTER" : g.play_seconds ? playTime(g.play_seconds).toUpperCase() + " DE JEU" : "JAMAIS LANCÉ"}{g.last_played_at ? " · " + ago(g.last_played_at).toUpperCase() : ""}</small>
          <Actes g={g} onPlay={onPlay} onCard={onCard} onSaves={onSaves} onFile={onFile} menu={menuFor} />
          </div>
        </div>
        <section className="sw-row" ref={row} tabIndex={0} onKeyDown={key} aria-label="Tes jeux récents">
          {L.slice(0, 12).map((x, n) => { const q = pf(x.platform); return (
            <button key={x.id} className={"sw-tile bx b-" + q.box + (n === i ? " on" : "")} style={{ "--pc": q.color, "--i": n }} aria-label={x.title}
              onClick={() => (n === i ? onPlay(x, shotOf(x) ? "auto" : null) : setSel(n))} {...pressMenu(menuFor(x))} data-testid={`sw-tile-${x.id}`}>
              <span className="sw-box"><GameBox g={x} neuf /></span>
              {shotOf(x) && !isWish(x) && <i className="sw-play" title="Partie en cours"><IoPlayForward size={14} /></i>}
              {isWish(x) && <i className="sw-nof mono">SANS FICHIER</i>}
            </button>); })}
          <button className="sw-tile all" style={{ "--i": Math.min(12, L.length) }} onClick={onLib} aria-label="Toute la ludothèque"><span className="sw-tile-in"><IoLibraryOutline size={30} /><small>Toute la ludothèque</small></span></button>
        </section>
      </> : <section className="sw-vide"><b>Ta console attend ses premiers jeux</b><span className="sw-acts"><button className="sw-b main" onClick={() => onPage("shop")}><IoStorefrontOutline size={18} />Ouvrir le catalogue</button><button className="sw-b" onClick={onAdd}><IoAdd size={18} />Mes fichiers</button></span></section>}
    </div>
  );
}

export function ArcadeConsoles({ all, onCons }) {
  return (
    <div className="sw-zone pg" data-testid="arcade-consoles">
      <header className="sw-pg-h"><h1>Les consoles</h1></header>
      <div className="sw-cons">{PLATFORMS.map((c) => { const L = all.filter((g) => pf(g.platform).k === c.k); const t = L.reduce((s, g) => s + (g.play_seconds || 0), 0); return (
        <button key={c.k} className={"sw-con" + (L.length ? "" : " vide")} style={{ "--pc": c.color }} onClick={() => onCons(c.k)} data-testid={`sw-con-${c.k}`}>
          <span className="sw-con-k">{KJ[c.k]}</span><span className="ar-pill big">{c.short}</span><b>{c.label}</b><small className="mono">{c.gen.toUpperCase()}</small>
          <span className="sw-con-n">{L.length ? `${L.length} jeu${L.length > 1 ? "x" : ""} · ${t ? playTime(t) : "jamais lancé"}` : "Aucun jeu"}</span>
          <span className="sw-con-carts">{L.slice(0, 4).map((g) => (c.media === "boite" ? <GameBox key={g.id} g={g} size={0.4} neuf /> : <Cartridge key={g.id} g={g} mini />))}</span>
        </button>); })}
      </div>
    </div>
  );
}

export function ArcadeAlbum({ all, onPlay }) {
  const S = []; all.forEach((g) => Object.entries(g.prefs?.shots || {}).forEach(([k, v]) => { if (v?.img) S.push({ g, k, v }); }));
  S.sort((a, b) => String(b.v.at || "").localeCompare(String(a.v.at || "")));
  return (
    <div className="sw-zone pg" data-testid="arcade-album">
      <header className="sw-pg-h"><h1>L'album</h1><small className="mono">{S.length} CAPTURE{S.length > 1 ? "S" : ""}</small></header>
      {S.length ? <div className="sw-album">{S.map((x) => (
        <button key={x.g.id + x.k} className="sw-shot" onClick={() => onPlay(x.g, x.k)} title="Reprendre ici"><span style={{ backgroundImage: `url("${x.v.img}")` }} /><b>{x.g.title}</b><small className="mono">{SLOT(x.k)}{x.v.at ? " · " + ago(x.v.at).toUpperCase() : ""}</small></button>))}
      </div> : <p className="at-empty">Les captures de tes parties apparaîtront ici.</p>}
    </div>
  );
}

// Le meuble : une armoire par console, sa lumière ; les tranches des boîtes sur des planches. Tirer une tranche la sort.
export function Meuble({ sections, menuFor, onPlay, onCard, onFile, onSaves }) {
  const [out, setOut] = useState(null); const drag = useRef(null);
  const down = (e, g) => { if (e.button) return; drag.current = { g, y: e.clientY, el: e.currentTarget, dy: 0 }; };
  useEffect(() => {
    const mv = (e) => { const d = drag.current; if (!d) return; d.dy = Math.min(0, e.clientY - d.y); if (d.dy < -4) { d.el.classList.add("tire"); d.el.style.setProperty("--ty", d.dy + "px"); } };
    const up = () => { const d = drag.current; drag.current = null; if (!d) return; d.el.classList.remove("tire"); d.el.style.removeProperty("--ty");
      if (d.dy < -110) onCard(d.g); else if (d.dy < -24) setOut(d.g.id); d.el.dataset.glisse = d.dy < -4 ? "1" : ""; };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
  }, [onCard]);
  return (
    <div className="mb" data-testid="arcade-meuble">{sections.map(({ p, items }) => {
      const o = items.find((g) => g.id === out); const rows = []; for (let r = 0; r < Math.max(1, Math.ceil(items.length / 14)); r++) rows.push(items.slice(r * 14, r * 14 + 14));
      return (
        <section key={p.k} className="mb-arm" style={{ "--pc": p.color }}>
          <span className="mb-lum" aria-hidden="true" />
          <header className="mb-h"><span className="ar-pill">{p.short}</span><b>{p.label}</b><small className="mono">{items.length} JEU{items.length > 1 ? "X" : ""}</small></header>
          {o && <div className="mb-vit"><span className="mb-vit-box"><GameBox g={o} size={1.1} /></span><span className="mb-vit-tx"><small className="mono">{p.short} · {isWish(o) ? "SANS FICHIER" : o.play_seconds ? playTime(o.play_seconds).toUpperCase() : "JAMAIS LANCÉ"}</small><b>{o.title}</b>
            <span className="sw-acts"><Actes g={o} onPlay={onPlay} onCard={onCard} onSaves={onSaves} onFile={onFile} menu={menuFor} court /><button className="sw-b ic" onClick={() => setOut(null)} aria-label="Ranger la boîte"><IoClose size={18} /></button></span></span></div>}
          {rows.map((R, r) => (
            <div key={r} className="mb-row">{R.map((g, n) => (
              <button key={g.id} className={`mb-sp b-${p.box}${isWish(g) ? " nofile" : ""}${out === g.id ? " out" : ""}`} style={{ "--pc": p.color, "--i": r * 14 + n }} aria-label={g.title}
                onPointerDown={(e) => down(e, g)} onClick={(e) => { if (e.currentTarget.dataset.glisse === "1") { e.currentTarget.dataset.glisse = ""; return; } setOut(out === g.id ? null : g.id); }} {...pressMenu(menuFor(g))} data-testid={`mb-${g.id}`}>
                <span className="mb-sp-in" style={{ "--h": hueOf(g.title) }}><i className="mb-band mono">{p.short}</i><b>{g.title}</b><i className="mb-bar" aria-hidden="true" /><i className="mb-nx mono">NX</i></span>
                {shotOf(g) && !isWish(g) && <i className="mb-live" aria-hidden="true" />}
              </button>))}<i className="mb-bout" aria-hidden="true" /></div>))}
        </section>);
    })}</div>
  );
}
