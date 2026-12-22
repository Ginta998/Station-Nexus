import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoAdd, IoPlay, IoSearch, IoClose, IoChevronBack, IoChevronForward, IoListOutline, IoCheckmark, IoOpenOutline } from "react-icons/io5";
import { toEmbed, popOut } from "@/lib/embed";
import { atelierApi, imgSrc } from "@/lib/atelier";
import { EmbedFrame } from "@/components/atelier/AppScreens";
import { useSel, BulkBar } from "@/components/atelier/Bulk";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import { vidOf } from "@/components/atelier/Cinema";
import MenuSections, { useBarreQuiSEfface } from "@/components/atelier/MenuSections";
import "@/components/atelier/videotheque.css";

/* La Vidéothèque (20 déc., Brichel : « mon Canal+ personnel avec YouTube et toutes mes autres vidéos ») :
   une une plein cadre qui défile, des rangées de vignettes (Reprendre, le Top 10 de tes ajouts, tes rubriques),
   les playlists en affiches avec leur propre page, les sites intégrés à part. Une seule barre : un lien l'ajoute,
   des mots cherchent sur YouTube. Tout le reste au clic droit (appui long sur téléphone) ou dans « + ». */
const PL_KEY = "nexus-playlists";
const ORDER_KEY = "nexus-salon-order";
const ORDRE = ["playlists", "watch", "video", "listen", "integrations"];
const NOMS = { watch: "À regarder", video: "Mes vidéos", listen: "À écouter", playlists: "Tes playlists", integrations: "Sites" };
const loadPls = (f) => { try { const v = JSON.parse(localStorage.getItem(PL_KEY) || "null"); if (Array.isArray(v)) return v; } catch (_) { /* rien */ } return Array.isArray(f) ? f : []; };
const loadOrder = () => { try { const v = JSON.parse(localStorage.getItem(ORDER_KEY) || "null"); if (Array.isArray(v)) return [...v.filter((k) => ORDRE.includes(k)), ...ORDRE.filter((k) => !v.includes(k))]; } catch (_) { /* rien */ } return ORDRE; };
const pos = (u) => { try { return [+localStorage.getItem("nx-pos:" + u) || 0, +localStorage.getItem("nx-dur:" + u) || 0]; } catch (_) { return [0, 0]; } };
// une image choisie (couverture) passe avant la miniature YouTube
const vignette = (l, q = "hqdefault") => { if (l?.image) return imgSrc(l.image); const v = vidOf(l?.url || ""); return v ? `https://i.ytimg.com/vi/${v}/${q}.jpg` : ""; };
const source = (l) => (toEmbed(l.url)?.provider || "").replace(/^www\./, "");
const estLien = (s) => /^(https?:\/\/|www\.)\S+$/i.test(s.trim()) || /(youtube\.com|youtu\.be|spotify\.com|twitch\.tv|vimeo\.com)\//i.test(s);
// une teinte tirée du titre, pour les vignettes sans image
const teinte = (t) => { let h = 0; for (const c of String(t || "")) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

export default function Videotheque({ at, launch, mini, YtSync }) {
  const links = at.links.filter((l) => l.kind !== "app");
  const par = (k) => links.filter((l) => l.kind === k);
  const watch = par("watch"), listen = par("listen"), video = par("video"), sites = par("site");
  const regardables = links.filter((l) => l.kind !== "site");
  const [playlists, setPlaylists] = useState(() => (Array.isArray(at.config?.playlists) && at.config.playlists.length ? at.config.playlists : loadPls(at.config?.playlists)));
  const [order, setOrder] = useState(loadOrder);
  const [tab, setTab] = useState("accueil");
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [cherche, setCherche] = useState(false);
  const [openPl, setOpenPl] = useState(null); const [addTo, setAddTo] = useState(null); const [plus, setPlus] = useState(false);
  const [busy, setBusy] = useState(null); const [defile, setDefile] = useState(false);
  // l'en-tête devient plein dès qu'on a fait défiler (quel que soit le parent qui défile : fenêtre Nexus OS, page, téléphone)
  useEffect(() => {
    const el = root.current; if (!el) return undefined;
    const sur = (e) => { const t = e.target; if (t !== document && t !== el && !(t?.contains && t.contains(el))) return; const r = el.getBoundingClientRect(); const top = t === document || t === el ? (t === el ? el.scrollTop : window.scrollY) : t.getBoundingClientRect().top - r.top; setDefile(top > 40); };
    document.addEventListener("scroll", sur, true); return () => document.removeEventListener("scroll", sur, true);
  }, []);
  const sel = useSel(); const file = useRef(null); const root = useRef(null);
  const itemsDe = (p) => (p.ids || []).map((id) => links.find((l) => l.id === id)).filter(Boolean);

  // l'en-tête devient plein dès qu'on descend
  useEffect(() => { const el = root.current; if (!el) return undefined; let host = el.parentElement; while (host && host !== document.body) { const o = getComputedStyle(host).overflowY; if (o === "auto" || o === "scroll") break; host = host.parentElement; } const h = host && host !== document.body ? host : window;
    const on = () => setDefile(((h === window ? window.scrollY : h.scrollTop) || 0) > 40); h.addEventListener("scroll", on, { passive: true }); on(); return () => h.removeEventListener("scroll", on); }, []);

  // ===== jouer =====
  const play = (item, items) => { const em = toEmbed(item.url); if (em?.blocked) return popOut(item.url); const list = items?.length ? items : [item]; const qi = Math.max(0, list.findIndex((x) => x.id === item.id)); launch({ title: item.title, url: item.url, queue: list.map((x) => ({ title: x.title, url: x.url })), qi }); };

  // ===== ajouter : un lien l'ajoute ; des mots cherchent sur YouTube =====
  const soumettre = async (e) => {
    e.preventDefault(); const v = q.trim(); if (!v) return;
    if (estLien(v)) {
      const url = /^www\./i.test(v) ? "https://" + v : v; const em = toEmbed(url); if (!em) return toast.error("Ce lien ne se lit pas ici");
      let t = ""; const y = vidOf(url);
      if (y) { try { const r = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${y}&format=json`); if (r.ok) { const d = await r.json(); if (d?.title) t = d.title; } } catch (_) { /* rien */ } }
      const kind = em.ratio === "audio" || em.audio ? "listen" : em.ratio === "page" ? "site" : "watch";
      await at.saveLink({ title: t || em.provider, url: url.trim(), kind }); setQ(""); setRes(null); toast.success(kind === "site" ? "Site ajouté" : "Ajouté à ta Vidéothèque"); return;
    }
    setCherche(true); try { setRes(await atelierApi.ytSearch(v)); } catch (_) { toast.error("Recherche impossible"); } setCherche(false);
  };
  const deja = useMemo(() => new Set(links.map((l) => vidOf(l.url)).filter(Boolean)), [links]);
  const ajouterRes = async (v) => { await at.saveLink({ title: v.title, url: `https://www.youtube.com/watch?v=${v.id}`, kind: "watch" }); toast.success("Ajouté à ta Vidéothèque"); };
  const upload = async (f) => { if (!f) return; try { setBusy(0); const up = await atelierApi.upload(f, (p) => setBusy(Math.round(p * 100))); await at.saveLink({ title: f.name.replace(/\.[^.]+$/, ""), url: up.url, kind: f.type.startsWith("audio/") ? "listen" : "video" }); toast.success("Ajouté à tes vidéos"); } catch (e) { toast.error(e?.response?.data?.detail || "Envoi impossible"); } finally { setBusy(null); } };

  // ===== modifier, ranger =====
  const savePl = (pl) => { setPlaylists(pl); at.saveConfig({ playlists: pl }); try { localStorage.setItem(PL_KEY, JSON.stringify(pl)); } catch (_) { /* rien */ } };
  const nouvellePl = async (ids = []) => { const n = await labPrompt("Le nom de la playlist (ex. One Piece)"); if (n && n.trim()) { savePl([...playlists, { id: "pl-" + Date.now(), name: n.trim(), ids: [].concat(ids) }]); setAddTo(null); sel.clear(); toast.success("Playlist créée"); } };
  const ajouterA = (plId, ids) => { const a = [].concat(ids); savePl(playlists.map((p) => (p.id === plId ? { ...p, ids: [...p.ids, ...a.filter((x) => !p.ids.includes(x))] } : p))); setAddTo(null); sel.clear(); toast.success("Ajouté à la playlist"); };
  const renommer = async (l) => { const t = await labPrompt("Le titre", l.title || ""); if (t === null) return; const u = await labPrompt("Le lien (s'il ne marche plus)", l.url || ""); if (u === null) return; at.saveLink({ ...l, title: t.trim() || l.title, url: u.trim() || l.url }).then(() => toast.success("Modifié")); };
  const renommerPl = async (p) => { const n = await labPrompt("Le nom de la playlist", p.name); if (n && n.trim()) savePl(playlists.map((x) => (x.id === p.id ? { ...x, name: n.trim() } : x))); };
  const supprimerPl = async (p) => { if (await labConfirm(`Supprimer « ${p.name} » ? Les vidéos restent dans ta Vidéothèque.`)) { savePl(playlists.filter((x) => x.id !== p.id)); setOpenPl(null); } };
  const retirerDe = (p, id) => savePl(playlists.map((x) => (x.id === p.id ? { ...x, ids: x.ids.filter((i) => i !== id) } : x)));
  const deplacerRang = (k, d) => { const i = order.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= order.length) return; const o = [...order]; [o[i], o[j]] = [o[j], o[i]]; setOrder(o); try { localStorage.setItem(ORDER_KEY, JSON.stringify(o)); } catch (_) { /* rien */ } };
  const supprimerSel = async () => { if (!(await labConfirm(`Retirer ${sel.ids.length} vidéo${sel.ids.length > 1 ? "s" : ""} ?`))) return; await Promise.all(sel.ids.map((id) => at.removeLink(id))); toast.success("Retirées"); sel.clear(); };
  const menuDe = (l, items, pl) => () => ({ title: l.title, entries: [
    { label: "Regarder", onClick: () => play(l, items) },
    ...(toEmbed(l.url)?.blocked ? [] : [{ label: "Dans le mini-lecteur", onClick: () => mini({ title: l.title, url: l.url }) }]),
    { label: "Ajouter à une playlist…", onClick: () => setAddTo(l.id) },
    ...(pl ? [{ label: `Retirer de « ${pl.name} »`, onClick: () => retirerDe(pl, l.id) }] : []),
    { label: "Modifier le titre et le lien…", onClick: () => renommer(l) },
    { label: "Sélectionner", onClick: () => sel.toggle(l.id) },
    "-", { label: "Retirer de la Vidéothèque", danger: true, onClick: () => at.removeLink(l.id) },
  ] });
  const menuRang = (k) => () => ({ title: NOMS[k], entries: [{ label: "Monter cette rangée", onClick: () => deplacerRang(k, -1) }, { label: "Descendre cette rangée", onClick: () => deplacerRang(k, 1) }] });

  // ===== la une : les dernières vidéos, qui défilent =====
  const une = useMemo(() => [...watch, ...video, ...listen].slice(0, 6), [watch, video, listen]);
  const [ui, setUi] = useState(0); const [pause, setPause] = useState(false);
  useEffect(() => { if (une.length < 2 || pause || openPl || res) return undefined; const t = setTimeout(() => setUi((i) => (i + 1) % une.length), 8000); return () => clearTimeout(t); }, [ui, une.length, pause, openPl, res]);
  const u = une[ui % Math.max(1, une.length)];

  const reprendre = regardables.map((l) => ({ l, p: pos(l.url) })).filter(({ p }) => p[0] > 5).slice(0, 14);
  const top = [...regardables].slice(0, 10);
  const ONGLETS = [["accueil", "Accueil"], ...(playlists.length ? [["playlists", "Playlists"]] : []), ...(watch.length ? [["watch", "À regarder"]] : []), ...(video.length ? [["video", "Mes vidéos"]] : []), ...(listen.length ? [["listen", "Musique"]] : []), ...(sites.length ? [["sites", "Sites"]] : [])];
  const allerTab = (k) => { setTab(k); setOpenPl(null); setRes(null); root.current?.scrollIntoView({ block: "start" }); };
  const pl = playlists.find((p) => p.id === openPl);

  const carte = (l, items, dansPl, num) => { const im = vignette(l); const p = pos(l.url); const blo = toEmbed(l.url)?.blocked;
    return (
      <div key={l.id} className={"vt-carte" + (num ? " num" : "") + (sel.has(l.id) ? " choisie" : "")} role="button" tabIndex={0} onClick={() => (sel.on ? sel.toggle(l.id) : play(l, items))} onKeyDown={(e) => { if (e.key === "Enter") play(l, items); }} {...pressMenu(menuDe(l, items, dansPl))} data-testid={`atelier-show-${l.id}`}>
        {num && <span className="vt-num" aria-hidden="true">{num}</span>}
        <span className="vt-im" style={{ "--h": teinte(l.title), ...(im ? { "--img": `url(${im})` } : {}) }}>{!im && <b className="vt-sans">{l.title}</b>}
          <i className="vt-lire" aria-hidden="true">{blo ? <IoOpenOutline /> : <IoPlay />}</i>
          {p[0] > 5 && <i className="vt-pro"><b style={{ width: p[1] ? Math.min(100, (p[0] / p[1]) * 100) + "%" : "30%" }} /></i>}
          {sel.on && <i className="vt-coche">{sel.has(l.id) ? <IoCheckmark /> : null}</i>}
        </span>
        <span className="vt-tx"><b>{l.title}</b><small>{source(l)}{p[1] && p[0] > 5 ? ` · reste ${Math.max(1, Math.round((p[1] - p[0]) / 60))} min` : ""}</small></span>
      </div>); };
  const affiche = (p) => { const its = itemsDe(p); const ims = its.slice(0, 4).map((l) => vignette(l)).filter(Boolean);
    return (
      <div key={p.id} className="vt-affiche" role="button" tabIndex={0} onClick={() => { setOpenPl(p.id); root.current?.scrollIntoView({ block: "start" }); }} onKeyDown={(e) => { if (e.key === "Enter") setOpenPl(p.id); }}
        {...pressMenu(() => ({ title: p.name, entries: [{ label: "Tout lire", onClick: () => its.length && play(its[0], its) }, { label: "Renommer…", onClick: () => renommerPl(p) }, "-", { label: "Supprimer la playlist", danger: true, onClick: () => supprimerPl(p) }] }))} data-testid={`atelier-pl-${p.id}`}>
        <span className={"vt-mos n" + Math.max(1, ims.length)} style={{ "--h": teinte(p.name) }}>{ims.map((im, i) => <i key={i} style={{ "--img": `url(${im})` }} />)}</span>
        <span className="vt-aff-tx"><small>{its.length} vidéo{its.length > 1 ? "s" : ""}</small><b>{p.name}</b></span>
      </div>); };
  const rangeeDe = (k) => {
    if (k === "playlists") return playlists.length ? <Rangee key={k} k={k} titre={NOMS[k]} cls="affiches" menu={menuRang(k)}>{playlists.map((p) => affiche(p))}</Rangee> : null;
    if (k === "integrations") return sites.length ? <Rangee key={k} k={k} titre={NOMS[k]} cls="sites" menu={menuRang(k)}>{sites.map((l) => <div key={l.id} className="vt-site" role="button" tabIndex={0} onClick={() => allerTab("sites")} {...pressMenu(menuDe(l, sites))}><span style={{ "--h": teinte(l.title) }}><b>{(l.title || "?")[0]}</b></span><i><b>{l.title}</b><small>{source(l)}</small></i></div>)}</Rangee> : null;
    const items = { watch, video, listen }[k]; return items.length ? <Rangee key={k} k={k} titre={NOMS[k]} menu={menuRang(k)}>{items.map((l) => carte(l, items))}</Rangee> : null;
  };

  const barreCachee = useBarreQuiSEfface(root); // 22 déc. (Brichel) : la barre s'efface en descendant, revient en remontant
  return (
    <section className={"at-view vt" + (defile ? " defile" : "") + (barreCachee && !plus ? " sans-barre" : "")} ref={root} data-testid="atelier-salon">
      {/* l'en-tête : la marque, les onglets, la barre (un lien ajoute, des mots cherchent), « + » */}
      <header className="vt-haut nx-noglass">
        <button type="button" className="vt-marque" onClick={() => allerTab("accueil")}><i aria-hidden="true">画</i>VIDÉOTHÈQUE</button>
        <nav className="vt-onglets" role="tablist">{ONGLETS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k && !pl && !res} className={tab === k && !pl && !res ? "on" : ""} onClick={() => allerTab(k)} data-testid={`atelier-salon-tab-${k}`}>{l}</button>)}</nav>
        <MenuSections items={ONGLETS} value={tab} onChange={allerTab} label="La Vidéothèque" testid="atelier-salon-menu" />
        <form className="vt-barre" onSubmit={soumettre}><IoSearch /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher sur YouTube, ou coller un lien" aria-label="Chercher ou ajouter" data-testid="atelier-salon-url" />{(q || res) && <button type="button" onClick={() => { setQ(""); setRes(null); }} aria-label="Effacer"><IoClose /></button>}</form>
        <button type="button" className={"vt-plus" + (plus ? " on" : "")} onClick={() => setPlus((x) => !x)} aria-label="Importer, créer une playlist, suivre une playlist YouTube" data-testid="atelier-salon-plus"><IoAdd /></button>
      </header>
      {plus && <div className="vt-feuille" data-testid="atelier-salon-feuille">
        <div className="vt-feuille-a">
          <button type="button" onClick={() => { setPlus(false); file.current?.click(); }} disabled={busy !== null} data-testid="atelier-salon-upload">{busy !== null ? `Envoi… ${busy} %` : "Importer une vidéo ou un son"}</button>
          <button type="button" onClick={() => { setPlus(false); nouvellePl(); }} data-testid="atelier-salon-newpl">Nouvelle playlist</button>
          <button type="button" onClick={() => { setPlus(false); sel.toggle(regardables[0]?.id); }} disabled={!regardables.length}>Sélectionner plusieurs vidéos</button>
        </div>
        {YtSync && <YtSync at={at} onPlaylists={(p) => { setPlaylists(p); try { localStorage.setItem(PL_KEY, JSON.stringify(p)); } catch (_) { /* rien */ } }} />}
      </div>}
      <input ref={file} hidden type="file" accept="video/*,audio/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; upload(f); }} />

      {res ? (
        <div className="vt-page" data-testid="atelier-salon-ytsearch">
          <h2 className="vt-titre">{cherche ? "Recherche…" : `${res.length} résultat${res.length > 1 ? "s" : ""}`}<small>sur YouTube</small></h2>
          <div className="vt-grille">{res.map((v) => (
            <div key={v.id} className="vt-carte" data-testid={`atelier-ytres-${v.id}`}>
              <span className="vt-im" style={{ "--h": teinte(v.title), "--img": `url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)` }} role="button" tabIndex={0} onClick={() => launch({ title: v.title, url: `https://www.youtube.com/watch?v=${v.id}` })}>{v.length && <em className="vt-duree">{v.length}</em>}<i className="vt-lire" aria-hidden="true"><IoPlay /></i></span>
              <span className="vt-tx"><b>{v.title}</b><small>{v.author}{v.views ? ` · ${v.views} vues` : ""}</small></span>
              <button type="button" className={"vt-ajout" + (deja.has(v.id) ? " on" : "")} disabled={deja.has(v.id)} onClick={() => ajouterRes(v)} data-testid={`atelier-ytadd-${v.id}`}>{deja.has(v.id) ? <><IoCheckmark /> Dans ta Vidéothèque</> : <><IoAdd /> Ajouter</>}</button>
            </div>))}{!res.length && !cherche && <p className="vt-vide">Aucun résultat.</p>}</div>
        </div>
      ) : pl ? (() => { const its = itemsDe(pl); const im = its[0] ? vignette(its[0], "maxresdefault") : ""; return (
        <div className="vt-plpage" data-testid="atelier-pl-open">
          <div className="vt-plhero" style={{ "--h": teinte(pl.name) }}>{im && <i className="vt-bg" style={{ "--h": teinte(pl.name), "--img": `url(${im}), url(${vignette(its[0])})` }} />}
            <div className="vt-une-tx"><button type="button" className="vt-retour" onClick={() => setOpenPl(null)}><IoChevronBack /> Playlists</button><small>PLAYLIST · {its.length} VIDÉO{its.length > 1 ? "S" : ""}</small><h1>{pl.name}</h1>
              <div className="vt-acts">{its.length > 0 && <button type="button" className="vt-btn prim" onClick={() => play(its[0], its)}><IoPlay /> Tout lire</button>}<button type="button" className="vt-btn" onClick={() => renommerPl(pl)}>Renommer</button><button type="button" className="vt-btn" onClick={() => supprimerPl(pl)}>Supprimer</button></div></div>
          </div>
          <ol className="vt-episodes">{its.map((l, i) => { const p = pos(l.url); const v = vignette(l); return (
            <li key={l.id} role="button" tabIndex={0} onClick={() => play(l, its)} {...pressMenu(menuDe(l, its, pl))} data-testid={`atelier-pl-ep-${l.id}`}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <span className="vt-im" style={{ "--h": teinte(l.title), ...(v ? { "--img": `url(${v})` } : {}) }}><i className="vt-lire" aria-hidden="true"><IoPlay /></i>{p[0] > 5 && <i className="vt-pro"><b style={{ width: p[1] ? Math.min(100, (p[0] / p[1]) * 100) + "%" : "30%" }} /></i>}</span>
              <span className="vt-tx"><b>{l.title}</b><small>{source(l)}{p[1] && p[0] > 5 ? ` · reste ${Math.max(1, Math.round((p[1] - p[0]) / 60))} min` : ""}</small></span>
            </li>); })}</ol>
          {!its.length && <p className="vt-vide">Vide pour l'instant : fais un clic droit sur une vidéo, puis « Ajouter à une playlist ».</p>}
        </div>); })() : tab === "accueil" ? (<>
        {u ? (
          <div className="vt-une" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)} data-testid="atelier-salon-une">
            {une.map((l, i) => <i key={l.id} className={"vt-bg" + (i === ui % une.length ? " on" : "")} style={{ "--h": teinte(l.title), ...(vignette(l) ? { "--img": `url(${vignette(l, "maxresdefault")}), url(${vignette(l)})` } : {}) }} />)}
            <div className="vt-une-tx" key={u.id}>
              <small>À LA UNE · {source(u).toUpperCase()}</small>
              <h1>{u.title}</h1>
              <div className="vt-acts"><button type="button" className="vt-btn prim" onClick={() => play(u, une)} data-testid="atelier-salon-une-play"><IoPlay /> Regarder</button><button type="button" className="vt-btn" onClick={() => setAddTo(u.id)}><IoListOutline /> Dans une playlist</button></div>
            </div>
            {une.length > 1 && <div className="vt-points">{une.map((l, i) => <button key={l.id} type="button" className={i === ui % une.length ? "on" : ""} onClick={() => setUi(i)} aria-label={`À la une ${i + 1}`}><i style={i === ui % une.length && !pause ? { animationDuration: "8s" } : undefined} /></button>)}</div>}
          </div>
        ) : (
          <div className="vt-une vide"><div className="vt-une-tx"><small>TA VIDÉOTHÈQUE</small><h1>Ton Canal personnel</h1><p>Colle un lien YouTube dans la barre en haut, ou cherche une vidéo par son nom.</p></div></div>
        )}
        {reprendre.length > 0 && <Rangee k="reprendre" titre="Reprendre">{reprendre.map(({ l }) => carte(l, regardables))}</Rangee>}
        {top.length >= 3 && <Rangee k="top" titre="Tes 10 derniers ajouts" cls="top">{top.map((l, i) => carte(l, top, null, i + 1))}</Rangee>}
        {order.map(rangeeDe)}
      </>) : tab === "playlists" ? (
        <div className="vt-page"><h2 className="vt-titre">Playlists<small>{playlists.length}</small></h2><div className="vt-grille affiches">{playlists.map((p) => affiche(p))}<button type="button" className="vt-affiche nouv" onClick={() => nouvellePl()}><span className="vt-mos"><IoAdd /></span><span className="vt-aff-tx"><b>Nouvelle playlist</b></span></button></div></div>
      ) : tab === "sites" ? (
        <div className="vt-page"><h2 className="vt-titre">Sites<small>{sites.length}</small></h2><div className="vt-sites">{sites.map((l) => (
          <div key={l.id} className="vt-sitebloc" {...pressMenu(menuDe(l, sites))} data-testid={`atelier-integ-${l.id}`}><div className="vt-sitebloc-h"><b>{l.title}</b><small>{source(l)}</small><button type="button" onClick={() => popOut(l.url)} aria-label="Ouvrir à côté"><IoOpenOutline /></button></div><div className="vt-sitebloc-f"><EmbedFrame url={l.url} /></div></div>))}</div></div>
      ) : (
        <div className="vt-page"><h2 className="vt-titre">{NOMS[tab]}<small>{({ watch, video, listen }[tab] || []).length}</small></h2><div className="vt-grille">{({ watch, video, listen }[tab] || []).map((l) => carte(l, { watch, video, listen }[tab]))}</div></div>
      )}

      <BulkBar sel={sel} all={regardables.map((l) => l.id)}>
        <button onClick={() => setAddTo(sel.ids)} data-testid="salon-bulk-playlist"><IoListOutline size={14} /> Ajouter à une playlist</button>
        <button className="danger" onClick={supprimerSel} data-testid="salon-bulk-delete">Retirer</button>
      </BulkBar>
      {addTo && createPortal(<div className="vt-choix" onClick={() => setAddTo(null)} data-testid="atelier-salon-pick"><div onClick={(e) => e.stopPropagation()}>
        <h3>Ajouter à une playlist</h3>
        {playlists.map((p) => <button key={p.id} type="button" onClick={() => ajouterA(p.id, addTo)}><span>{p.name}</span><small>{(p.ids || []).length}</small></button>)}
        <button type="button" className="nouv" onClick={() => nouvellePl(addTo)}><IoAdd /> Nouvelle playlist</button>
      </div></div>, document.body)}
    </section>
  );
}
// une rangée avec ses flèches (un vrai composant : le rail garde sa position quand la une change)
function Rangee({ k, titre, children, cls = "", menu }) {
  const ref = useRef(null); const sc = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: "smooth" });
  return (
    <section className={"vt-rangee " + cls} data-testid={`atelier-salon-${k}`}>
      <h3 {...(menu ? pressMenu(menu) : {})}>{titre}</h3>
      <div className="vt-rail-zone">
        <button type="button" className="vt-fl g" onClick={() => sc(-1)} aria-label="Précédent"><IoChevronBack /></button>
        <div className="vt-rail" ref={ref}>{children}</div>
        <button type="button" className="vt-fl d" onClick={() => sc(1)} aria-label="Suivant"><IoChevronForward /></button>
      </div>
    </section>);
}
