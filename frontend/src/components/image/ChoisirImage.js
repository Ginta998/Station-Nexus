import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoSearch, IoCloudUploadOutline, IoOpenOutline, IoArrowBack, IoLogoPinterest } from "react-icons/io5";
import { prendreImage, pinterestDe, mediaUrl } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import { ART_SOURCES } from "@/lib/sourcesImages";
import { useGalerie } from "@/components/atelier/nexusos/galerie";
import { useCouche } from "@/lib/couches";
import { useApp } from "@/context/AppContext";
import { fondsStation, portraitsStation, preparerStation } from "@/lib/affiche/station";
import "@/components/image/choisir.css";

// 24 déc. (Brichel) : choisir une image, au même endroit partout. Une recherche qui interroge toutes les sources d'un coup,
// ta galerie, un lien Pinterest (épingle ou tableau), une adresse, ou ton appareil.
// onPrendre(x) : x est un fichier (File) ou l'adresse d'une image déjà rapportée sur la Station.
const TAB = "nx-pin-tableaux";
const HORS = ["galerie", "pinterest", "station"]; // les vues où l'on ne cherche pas dehors
const lireTab = () => { try { return JSON.parse(localStorage.getItem(TAB) || "[]"); } catch (_) { return []; } };
const RECHERCHE = ART_SOURCES.filter((s) => s.run || s.k === "sgdb");
const TOUT = ["wiki", "jikan", "photos", "aic", "ol", "sgdb", "commons", "itunes"];
const lancer = (k, q) => (k === "sgdb" ? atelierApi.sgdbSearch(q).then((r) => (r.items || []).slice(0, 16).map((a) => ({ id: "s" + a.id, url: a.url, thumb: a.thumb, title: a.author ? `par ${a.author}` : "" }))) : ART_SOURCES.find((s) => s.k === k).run(q));
const tresser = (L) => { const out = [], n = Math.max(0, ...L.map((x) => x.length)); for (let i = 0; i < n; i++) L.forEach((x) => x[i] && out.push(x[i])); return out; };

// station : « fond » ou « image » (les fonds et les portraits), seulement pour une affiche : les images de la Station qu'on a le droit d'y mettre
export default function ChoisirImage({ titre = "Choisir une image", depart = "", station = "", onPrendre, onClose }) {
  const { isAdmin: moi } = useApp();
  const S = useMemo(() => (station === "fond" ? fondsStation(moi) : station === "image" ? [...fondsStation(moi), ...portraitsStation(moi)] : []), [station, moi]); const [fam, setFam] = useState(""); const Fam = S.find((g) => g.k === fam) || S[0];
  const G = useGalerie(); const [vue, setVue] = useState(depart ? "tout" : !G.length && S.length ? "station" : "galerie"); const [q, setQ] = useState(depart);
  const [res, setRes] = useState(null); const [occupe, setOccupe] = useState(false); const [vise, setVise] = useState(null); const [prend, setPrend] = useState(false);
  const [lien, setLien] = useState(""); const [pins, setPins] = useState(null); const [tab, setTab] = useState(lireTab); const [mot, setMot] = useState(""); const [n, setN] = useState(60);
  // une image de la Station se montre telle qu'elle arrivera sur l'affiche : pixels nets, personnage détouré
  const [pret, setPret] = useState(null);
  useEffect(() => { if (!vise?.decor?.pixel && !vise?.portrait) return undefined; let vif = true, u = ""; preparerStation(vise).then((x) => { if (vif && typeof x !== "string") { u = URL.createObjectURL(x); setPret({ de: vise.id, u }); } }).catch(() => {}); return () => { vif = false; if (u) URL.revokeObjectURL(u); setPret(null); }; }, [vise]);
  const jeton = useRef(0), corps = useRef(null);
  const retour = () => { if (vise) { setVise(null); return false; } onClose(); return true; }; const rr = useRef(retour); rr.current = retour;
  useCouche(true, () => rr.current());
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); rr.current(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, []);
  useEffect(() => { const c = (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); onPrendre(f); } }; window.addEventListener("paste", c); return () => window.removeEventListener("paste", c); }, [onPrendre]);

  const chercher = async (v = vue, t = q) => {
    t = t.trim(); if (!t || HORS.includes(v)) return; const moi = ++jeton.current; setOccupe(true); setMot(""); setRes(null); corps.current?.scrollTo(0, 0);
    if (v !== "tout") { try { const L = await lancer(v, t); if (moi === jeton.current) setRes(L); } catch (e) { if (moi === jeton.current) { setRes([]); setMot(e?.response?.data?.detail || "Cette source ne répond pas pour l'instant."); } } }
    else { const T = {}; let ko = 0; await Promise.all(TOUT.map((k) => lancer(k, t).then((L) => { if (moi !== jeton.current) return; T[k] = L.slice(0, 14); setRes(tresser(TOUT.map((x) => T[x] || []))); }).catch(() => { ko++; }))); if (moi === jeton.current && ko === TOUT.length) { setRes([]); setMot(window.__NX_PREVIEW ? "L'aperçu n'a pas Internet : la recherche marche sur ta Station en ligne." : "Les sources ne répondent pas pour l'instant."); } }
    if (moi === jeton.current) setOccupe(false);
  };
  useEffect(() => { if (depart) chercher("tout", depart); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const aller = (v) => { setVue(v); setMot(""); setN(60); setVise(null); if (!HORS.includes(v)) chercher(v); };
  const ouvrirLien = async (l = lien) => {
    l = l.trim(); if (!l) return; setOccupe(true); setMot(""); setPins(null);
    try { const L = await pinterestDe(l); setPins(L); if (!L.length) setMot("Rien à montrer : ce tableau est peut-être privé."); else if (L.length > 1) { const nom = decodeURIComponent((l.match(/pinterest\.[^/]+\/[^/]+\/([^/?#]+)/) || [])[1] || "Tableau").replace(/-/g, " "); const T = [{ nom, l }, ...lireTab().filter((x) => x.l !== l)].slice(0, 8); setTab(T); try { localStorage.setItem(TAB, JSON.stringify(T)); } catch (_) { /* rien */ } } else setVise(L[0]); }
    catch (e) { setPins([]); setMot(e?.response?.status === 404 ? "Mets d'abord à jour le serveur de ta Station." : e?.response?.data?.detail || (window.__NX_PREVIEW ? "L'aperçu n'a pas Internet : Pinterest marche sur ta Station en ligne." : "Pinterest ne répond pas pour l'instant.")); }
    setOccupe(false);
  };
  const adresse = /^https?:\/\/\S+$/.test(q.trim()); // une adresse collée dans la recherche
  const valider = (e) => { e.preventDefault(); const t = q.trim(); if (!t) return; if (/pin\.it|pinterest\./i.test(t) && adresse) { setLien(t); setVue("pinterest"); ouvrirLien(t); return; } if (adresse) { setVise({ url: t, thumb: t, title: "" }); return; } const v = HORS.includes(vue) ? "tout" : vue; setVue(v); chercher(v); };
  const prendre = async (x) => {
    if (prend) return; if (x.decor || x.portrait) { setPrend(true); try { onPrendre(await preparerStation(x), x.credit); } catch (_) { toast.error("Cette image ne s'ouvre pas. Réessaie."); } setPrend(false); return; }
    const u = x.url; if (/^(data|blob):/.test(u) || u.startsWith("/") || u.startsWith(window.location.origin)) { onPrendre(u); return; }
    setPrend(true); try { onPrendre((await prendreImage(u))?.url || u); } catch (e) { if ([404, 405].includes(e?.response?.status)) onPrendre(u); else toast.error(e?.response?.data?.detail || "Cette image ne se laisse pas prendre. Essaie une autre."); } setPrend(false);
  };
  const mienne = useMemo(() => { const t = q.trim().toLowerCase(); return G.filter((x) => vue !== "galerie" || !t || (x.t || []).some((y) => y.toLowerCase().includes(t))).map((x, i) => ({ id: "g" + i, url: x.src, thumb: x.src, title: (x.t || [])[0] || "" })); }, [G, q, vue]);
  const L = vue === "station" ? Fam?.L : vue === "galerie" ? mienne : vue === "pinterest" ? pins : res;
  const chez = q.trim() && !adresse ? `https://www.pinterest.fr/search/pins/?q=${encodeURIComponent(q.trim())}` : "https://www.pinterest.fr/";

  return createPortal(<div className="chx" role="dialog" aria-modal="true" aria-label={titre} data-testid="choisir-image" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = [...(e.dataTransfer.files || [])].find((x) => /^image\//.test(x.type)); if (f) onPrendre(f); }}>
    <header><button type="button" className="chx-x" onClick={() => rr.current()} aria-label={vise ? "Revenir aux images" : "Fermer"}>{vise ? <IoArrowBack size={22} /> : <IoClose size={24} />}</button><h2>{titre}</h2>
      <label className="chx-app"><IoCloudUploadOutline size={20} /> Mon appareil<input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onPrendre(f); }} data-testid="choisir-fichier" /></label></header>
    {vise ? <div className="chx-vise"><img src={pret?.de === vise.id ? pret.u : mediaUrl(vise.url)} className={vise.decor || vise.portrait ? "chx-pix" : undefined} alt={vise.title || "L'image choisie"} referrerPolicy="no-referrer" onError={(e) => { if (vise.thumb && e.currentTarget.src !== vise.thumb) e.currentTarget.src = vise.thumb; }} />{vise.title && <p>{vise.title}{vise.par ? `, par ${vise.par}` : ""}</p>}<button type="button" className="chx-go" disabled={prend} onClick={() => prendre(vise)} data-testid="choisir-prendre">{prend ? "Elle arrive…" : "Prendre cette image"}</button></div> : <>
      <form onSubmit={valider} className="chx-q"><IoSearch size={20} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={vue === "galerie" ? "Un film, un manga, une ambiance…" : ART_SOURCES.find((s) => s.k === vue)?.ph || "Un film, un manga, une ambiance…"} aria-label="Chercher une image" enterKeyHint="search" data-testid="choisir-q" /><button type="submit">Chercher</button></form>
      <nav className="chx-s" aria-label="Où chercher">{[["galerie", "Ma galerie"], ...(S.length ? [["station", "De la Station"]] : []), ["pinterest", "Pinterest"], ["tout", "Tout"], ...RECHERCHE.map((s) => [s.k, s.label])].map(([k, l]) => <button key={k} type="button" aria-current={vue === k || undefined} onClick={() => aller(k)} data-testid={`choisir-${k}`}>{l}</button>)}</nav>
      <div className="chx-c" ref={corps}>
        {vue === "pinterest" && <div className="chx-pin">
          <a href={chez} target="_blank" rel="noreferrer"><IoLogoPinterest size={24} /><span><b>Chercher sur Pinterest</b><small>Puis « Partager » et « Copier le lien », sur une épingle ou un tableau.</small></span><IoOpenOutline size={20} /></a>
          <form onSubmit={(e) => { e.preventDefault(); ouvrirLien(); }} className="chx-q"><input value={lien} onChange={(e) => setLien(e.target.value)} onPaste={(e) => { const t = e.clipboardData.getData("text"); if (/pin\.it|pinterest\.|pinimg/i.test(t)) { e.preventDefault(); setLien(t); ouvrirLien(t); } }} placeholder="Colle le lien ici" aria-label="Le lien Pinterest" inputMode="url" data-testid="choisir-lien" /><button type="submit">Ouvrir</button></form>
          {tab.length > 0 && <p className="chx-tab">{tab.map((t) => <button key={t.l} type="button" onClick={() => { setLien(t.l); ouvrirLien(t.l); }}>{t.nom}</button>)}</p>}
        </div>}
        {vue === "station" && S.length > 1 && <p className="chx-tab" role="group" aria-label="Les familles">{S.map((g) => <button key={g.k} type="button" aria-pressed={g === Fam} onClick={() => { setFam(g.k); setN(60); }} data-testid={`choisir-fam-${g.k}`}>{g.nom}</button>)}</p>}
        {occupe && !L?.length && <p className="chx-mot" role="status">Je cherche…</p>}
        {mot && <p className="chx-mot" role="status">{mot}</p>}
        {vue === "galerie" && !mienne.length && <p className="chx-mot">{G.length ? "Rien de ce nom dans ta galerie. « Chercher » regarde partout ailleurs." : "Ta galerie est vide pour l'instant. Écris ce que tu cherches."}</p>}
        {!mot && !occupe && L && !L.length && vue !== "galerie" && <p className="chx-mot">Rien trouvé. Essaie en anglais, ou un autre mot.</p>}
        {!mot && !occupe && !L && !HORS.includes(vue) && <p className="chx-mot">Écris ce que tu cherches.</p>}
        {L?.length > 0 && <div className="chx-g">{L.slice(0, n).map((x, i) => <button key={x.id + "-" + i} type="button" onClick={() => setVise(x)} title={x.title} data-testid="choisir-une"><img src={mediaUrl(x.thumb || x.url)} className={x.portrait ? "chx-pix" : undefined} alt={x.title || "Image " + (i + 1)} loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.parentElement.hidden = true; }} /></button>)}</div>}
        {L?.length > n && <button type="button" className="chx-plus" onClick={() => setN(n + 60)}>Voir plus</button>}
      </div></>}
  </div>, document.body);
}
