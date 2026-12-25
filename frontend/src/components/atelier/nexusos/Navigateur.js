import { useEffect, useRef, useState } from "react";
import { IoArrowBack, IoArrowForward, IoReload, IoOpenOutline, IoStar, IoStarOutline, IoAdd, IoClose, IoBookOutline, IoSearch, IoHomeOutline } from "react-icons/io5";
import { atelierApi } from "@/lib/atelier";
import { AccueilYT, PageChaine, PageVideo, VideosYT } from "@/components/atelier/nexusos/YouTube";
import { ajouterAdresses } from "@/components/atelier/nexusos/galerie";

// 18 déc. (Brichel) : Nexus Navigateur. Chercher sur Google, YouTube, Wikipédia, Pinterest, Canva… sans quitter l'Atelier.
// Les grands sites refusent souvent d'être affichés dans un autre site (une protection contre les arnaques) : la Station le
// vérifie d'abord (en-têtes X-Frame-Options et frame-ancestors). Si le site accepte, il s'ouvre dans la fenêtre ; sinon,
// une carte propose le mode lecture (le texte et les images, aux couleurs du thème) ou l'ouverture dans un onglet.
// YouTube et SteamGridDB ont leurs résultats directement ici ; une vidéo se lit dans la fenêtre, toujours visible.
const MOTEURS = [
  { k: "google", n: "Google", url: (q) => `https://www.google.com/search?igu=1&q=${q}`, cadre: true },
  { k: "youtube", n: "YouTube", ici: "yt" },
  { k: "images", n: "Images", url: (q) => `https://www.google.com/search?igu=1&tbm=isch&q=${q}`, cadre: true },
  { k: "wiki", n: "Wikipédia", url: (q) => `https://fr.wikipedia.org/w/index.php?search=${q}` },
  { k: "pinterest", n: "Pinterest", url: (q) => `https://www.pinterest.fr/search/pins/?q=${q}` },
  { k: "canva", n: "Canva", url: (q) => `https://www.canva.com/search/templates?q=${q}` },
  { k: "artstation", n: "ArtStation", url: (q) => `https://www.artstation.com/search?sort_by=relevance&query=${q}` },
  { k: "letterboxd", n: "Letterboxd", url: (q) => `https://letterboxd.com/search/${q}/` },
  { k: "sgdb", n: "SteamGridDB", ici: "sgdb" },
];
const SIGNETS_DEF = [
  ["YouTube", "https://www.youtube.com"], ["Google", "https://www.google.com/webhp?igu=1"], ["Canva", "https://www.canva.com"], ["Pinterest", "https://www.pinterest.fr"],
  ["ArtStation", "https://www.artstation.com"], ["Wikipédia", "https://fr.wikipedia.org"], ["Letterboxd", "https://letterboxd.com"], ["SteamGridDB", "https://www.steamgriddb.com"],
  ["Spotify", "https://open.spotify.com"], ["Figma", "https://www.figma.com"],
];
const lireJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
const ecrireJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* rien */ } };
const hote = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return u; } };
const estUrl = (t) => /^https?:\/\//i.test(t) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t);
// une vidéo YouTube : on la lit dans le lecteur intégrable (sans cookies), toujours visible
const ytId = (u) => { const m = String(u).match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/); return m ? m[1] : ""; };
// des adresses qui s'affichent toujours dans une fenêtre (leurs versions intégrables)
const toujoursCadre = (u) => /^https:\/\/www\.google\.com\/(search|webhp)\?(.*&)?igu=1/.test(u) || /^https:\/\/open\.spotify\.com\/embed\//.test(u) || /^https:\/\/www\.youtube-nocookie\.com\/embed\//.test(u);
const couleur = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 42% 38%)`; };

const nouvelOnglet = (p = "accueil") => ({ id: Math.random().toString(36).slice(2, 8), hist: [{ p }], i: 0 });
const depart = () => { try { const p = localStorage.getItem("nx-nav-depart"); localStorage.removeItem("nx-nav-depart"); return p === "yta" ? p : "accueil"; } catch (_) { return "accueil"; } };
const accueilYT = (u) => /^https?:\/\/(www\.|m\.)?youtube\.com\/?(feed\/subscriptions\/?)?([?#].*)?$/i.test(u);

export default function Navigateur({ at }) {
  const [onglets, setOnglets] = useState(() => [nouvelOnglet(depart())]); const [act, setAct] = useState(0);
  const O = onglets[act] || onglets[0]; const page = O.hist[O.i];
  const [champ, setChamp] = useState(""); const [moteur, setMoteur] = useState(() => lireJ("nx-nav-moteur", "google"));
  const [signets, setSignets] = useState(() => lireJ("nx-nav-signets", SIGNETS_DEF.map(([n, u]) => ({ n, u }))));
  const duBureau = (at?.links || []).filter((l) => l.kind === "app" && l.url && !signets.some((x) => x.u === l.url)).map((l) => ({ n: l.title, u: l.url, lien: l.id })); // 25 déc. : les outils du Bureau vivent ici
  const [cle, setCle] = useState(0); // recharger
  useEffect(() => { setChamp(page.p === "web" ? page.u : page.p === "yt" || page.p === "sgdb" ? page.q : ""); }, [act, O.i, page]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { ecrireJ("nx-nav-moteur", moteur); }, [moteur]);
  const maj = (f) => setOnglets((L) => L.map((o, j) => (j === act ? f(o) : o)));
  const aller = (p) => maj((o) => ({ ...o, hist: [...o.hist.slice(0, o.i + 1), p], i: o.i + 1 }));
  const video = (x) => aller({ p: "video", id: x.id, titre: x.title, auteur: x.author, ch: x.ch });
  const chaine = (ch, nom) => ch && aller({ p: "ytc", ch, nom });
  const ouvrir = (u) => { const id = ytId(u); aller(id ? { p: "video", id, u } : accueilYT(u) ? { p: "yta" } : { p: "web", u }); };
  const chercher = (t, m = moteur) => { t = t.trim(); if (!t) return; if (estUrl(t)) return ouvrir(/^https?:/i.test(t) ? t : "https://" + t);
    const M = MOTEURS.find((x) => x.k === m) || MOTEURS[0]; if (M.ici) return aller({ p: M.ici, q: t }); ouvrir(M.url(encodeURIComponent(t))); };
  const estSignet = page.p === "web" && signets.some((s) => s.u === page.u);
  const basculeSignet = () => { if (page.p !== "web") return; const L = estSignet ? signets.filter((s) => s.u !== page.u) : [...signets, { n: page.titre || hote(page.u), u: page.u }]; setSignets(L); ecrireJ("nx-nav-signets", L); };
  const dehors = (u) => { try { window.open(u, "_blank", "noopener"); } catch (_) { /* rien */ } };
  const urlCourante = page.p === "web" ? page.u : page.p === "video" ? `https://www.youtube.com/watch?v=${page.id}` : "";
  return (<div className="nav-app" data-testid="navigateur">
    <div className="nav-tabs">{onglets.map((o, j) => { const p = o.hist[o.i]; const t = p.p === "accueil" ? "Nouvel onglet" : p.p === "web" ? (p.titre || hote(p.u)) : p.p === "video" ? p.titre || "Vidéo" : p.p === "yta" ? "YouTube" : p.p === "ytc" ? p.nom : p.q; return <div key={o.id} className={"nav-tab" + (j === act ? " on" : "")}><button onClick={() => setAct(j)} title={t}>{t}</button>{onglets.length > 1 && <button className="x" aria-label="Fermer l'onglet" onClick={() => { setOnglets((L) => L.filter((_, k) => k !== j)); setAct((a) => Math.max(0, a >= j ? a - 1 : a)); }}><IoClose size={13} /></button>}</div>; })}
      <button className="nav-plus" onClick={() => { setOnglets((L) => [...L, nouvelOnglet()]); setAct(onglets.length); }} aria-label="Nouvel onglet" data-testid="nav-onglet"><IoAdd size={16} /></button></div>
    <form className="nav-barre" onSubmit={(e) => { e.preventDefault(); chercher(champ); }}>
      <button type="button" disabled={O.i === 0} onClick={() => maj((o) => ({ ...o, i: o.i - 1 }))} aria-label="Retour"><IoArrowBack size={17} /></button>
      <button type="button" disabled={O.i >= O.hist.length - 1} onClick={() => maj((o) => ({ ...o, i: o.i + 1 }))} aria-label="Avancer"><IoArrowForward size={17} /></button>
      <button type="button" onClick={() => setCle((c) => c + 1)} aria-label="Recharger"><IoReload size={16} /></button>
      <button type="button" onClick={() => aller({ p: "accueil" })} aria-label="Accueil"><IoHomeOutline size={16} /></button>
      <input value={champ} onChange={(e) => setChamp(e.target.value)} placeholder="Chercher, ou une adresse" aria-label="Adresse ou recherche" data-testid="nav-champ" />
      {page.p === "web" && <button type="button" onClick={basculeSignet} aria-label={estSignet ? "Retirer des signets" : "Ajouter aux signets"}>{estSignet ? <IoStar size={16} /> : <IoStarOutline size={16} />}</button>}
      {urlCourante && <button type="button" onClick={() => dehors(urlCourante)} aria-label="Ouvrir dans un onglet"><IoOpenOutline size={16} /></button>}
    </form>
    <div className="nav-corps" key={O.id + ":" + O.i + ":" + cle}>
      {page.p === "accueil" && <Accueil moteur={moteur} setMoteur={setMoteur} signets={[...signets, ...duBureau]} onChercher={chercher} onOuvrir={ouvrir}
        onRetirer={(u) => { const b = duBureau.find((x) => x.u === u); if (b) { at.removeLink(b.lien); return; } const L = signets.filter((s) => s.u !== u); setSignets(L); ecrireJ("nx-nav-signets", L); }} />}
      {page.p === "web" && <PageWeb u={page.u} onTitre={(t) => maj((o) => ({ ...o, hist: o.hist.map((h, k) => (k === o.i ? { ...h, titre: t } : h)) }))} onDehors={dehors} onLire={() => aller({ p: "lire", u: page.u })} />}
      {page.p === "lire" && <Lecture u={page.u} onDehors={dehors} />}
      {page.p === "video" && <PageVideo page={page} onVideo={video} onChaine={chaine} />}
      {page.p === "yta" && <AccueilYT onVideo={video} onChaine={chaine} />}
      {page.p === "ytc" && <PageChaine page={page} onVideo={video} />}
      {page.p === "yt" && <ResultatsYT q={page.q} onVideo={video} />}
      {page.p === "sgdb" && <ResultatsSGDB q={page.q} />}
    </div>
  </div>);
}

function Accueil({ moteur, setMoteur, signets, onChercher, onOuvrir, onRetirer }) {
  const [q, setQ] = useState(""); const [edit, setEdit] = useState(false);
  return (<div className="nav-acc">
    <form className="nav-grand" onSubmit={(e) => { e.preventDefault(); onChercher(q); }}><IoSearch size={20} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Chercher sur ${(MOTEURS.find((m) => m.k === moteur) || MOTEURS[0]).n}`} data-testid="nav-recherche" /></form>
    <div className="nav-moteurs">{MOTEURS.map((m) => <button key={m.k} className={moteur === m.k ? "on" : ""} onClick={() => { setMoteur(m.k); if (q.trim()) onChercher(q, m.k); else if (m.k === "youtube") onOuvrir("https://www.youtube.com"); }} data-testid={`nav-m-${m.k}`}>{m.n}</button>)}</div>
    <div className="nav-sh"><b>Tes signets</b><button onClick={() => setEdit((e) => !e)}>{edit ? "Terminé" : "Modifier"}</button></div>
    <div className="nav-sig">{signets.map((s) => <div key={s.u} className="nav-s"><button onClick={() => (edit ? null : onOuvrir(s.u))} title={s.u}><span className="nav-l" style={{ background: couleur(s.n) }}>{s.n.slice(0, 1).toUpperCase()}</span><small>{s.n}</small></button>{edit && <button className="x" onClick={() => onRetirer(s.u)} aria-label={`Retirer ${s.n}`}><IoClose size={13} /></button>}</div>)}</div>
  </div>);
}

function PageWeb({ u, onTitre, onDehors, onLire }) {
  const [info, setInfo] = useState(toujoursCadre(u) ? { embeddable: true } : undefined);
  useEffect(() => { if (toujoursCadre(u)) return undefined; let vivant = true; atelierApi.embedCheck(u).then((x) => { if (!vivant) return; setInfo(x || null); if (x?.title) onTitre(x.title); }, () => vivant && setInfo(null)); return () => { vivant = false; }; }, [u]); // eslint-disable-line react-hooks/exhaustive-deps
  if (info === undefined) return <div className="nav-att"><i /><span>{hote(u)}…</span></div>;
  if (info?.embeddable) return (<div className="nav-web"><iframe title={hote(u)} src={u} referrerPolicy="no-referrer-when-downgrade" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation" allow="fullscreen; autoplay; clipboard-write" />
    <p className="nav-note">Page blanche ? <button onClick={onLire}>Lire ici</button> · <button onClick={() => onDehors(u)}>Ouvrir dans un onglet ↗</button></p></div>);
  return (<div className="nav-carte">
    {info?.image && <div className="nav-ci" style={{ backgroundImage: `url(${JSON.stringify(info.image)})` }} />}
    <small>{info?.site || hote(u)}</small><b>{info?.title || hote(u)}</b>{info?.desc && <p>{info.desc}</p>}
    <p className="nav-pk">Ce site refuse d'être affiché dans un autre site. Tu peux le lire ici, sans publicités, ou l'ouvrir à côté.</p>
    <div><button className="fort" onClick={onLire} data-testid="nav-lire"><IoBookOutline size={16} /> Lire ici</button><button onClick={() => onDehors(u)}><IoOpenOutline size={16} /> Ouvrir dans un onglet</button></div>
  </div>);
}

function Lecture({ u, onDehors }) {
  const [d, setD] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { let v = true; atelierApi.lire(u).then((x) => v && setD(x), (e) => v && setErr(e?.response?.data?.detail || "Cette page n'a pas pu être lue.")); return () => { v = false; }; }, [u]);
  if (err) return <div className="nav-carte"><b>{err}</b><div><button onClick={() => onDehors(u)}><IoOpenOutline size={16} /> Ouvrir dans un onglet</button></div></div>;
  if (!d) return <div className="nav-att"><i /><span>Lecture de {hote(u)}…</span></div>;
  return (<article className="nav-lect" data-testid="nav-lecture"><small>{d.site} · MODE LECTURE</small><h1>{d.titre}</h1>
    {d.blocs.map((b, i) => (b.t === "h" ? <h2 key={i}>{b.v}</h2> : b.t === "img" ? <img key={i} src={b.v} alt={b.alt || ""} loading="lazy" /> : b.t === "q" ? <blockquote key={i}>{b.v}</blockquote> : <p key={i}>{b.v}</p>))}
    <button onClick={() => onDehors(u)}><IoOpenOutline size={15} /> La page d'origine</button></article>);
}

function ResultatsYT({ q, onVideo }) {
  const [L, setL] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { let v = true; atelierApi.ytSearch(q).then((x) => v && setL(Array.isArray(x) ? x : []), (e) => { if (v) { setErr(e?.response?.data?.detail || ""); setL([]); } }); return () => { v = false; }; }, [q]);
  if (!L) return <div className="nav-att"><i /><span>YouTube…</span></div>;
  if (!L.length) return <div className="nav-carte"><b>{err || `Rien trouvé pour « ${q} ».`}</b></div>;
  return <VideosYT L={L} onVideo={onVideo} />;
}

function ResultatsSGDB({ q }) {
  const [r, setR] = useState(null); const [err, setErr] = useState(""); const [kind, setKind] = useState("heroes"); const [pris, setPris] = useState(() => new Set());
  const charge = useRef(0);
  useEffect(() => { const n = ++charge.current; setR(null); atelierApi.sgdbSearch(q, null, kind).then((x) => n === charge.current && setR(Array.isArray(x) ? { items: [] } : x), (e) => n === charge.current && setErr(e?.response?.data?.detail || "SteamGridDB ne répond pas.")); }, [q, kind]);
  return (<div className="nav-sg">
    <div className="nav-moteurs">{[["heroes", "Bannières (fonds)"], ["grids", "Affiches"]].map(([k, l]) => <button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{l}</button>)}</div>
    {err ? <div className="nav-carte"><b>{err}</b></div> : !r ? <div className="nav-att"><i /><span>SteamGridDB…</span></div> : !r.items?.length ? <div className="nav-carte"><b>Rien trouvé pour « {q} ».</b></div>
      : <div className="nav-sgg">{r.items.map((x) => <button key={x.id} className={pris.has(x.url) ? "on" : ""} onClick={() => { if (pris.has(x.url)) return; ajouterAdresses([{ src: x.url, w: x.w, h: x.h }], q); setPris((s) => new Set([...s, x.url])); }} title="Ajouter à ma galerie"><img src={x.thumb} alt="" loading="lazy" /><i>{pris.has(x.url) ? "Dans ta galerie" : "+ Ma galerie"}</i></button>)}</div>}
  </div>);
}
