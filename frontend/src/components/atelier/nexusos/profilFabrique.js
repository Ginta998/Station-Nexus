import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose, IoChevronBack, IoAdd, IoPhonePortraitOutline, IoRefresh } from "react-icons/io5";
import { useThemeList } from "@/lib/themeStore";
import { ouvrir, lire, composer, enFichier, kanjiPour, KANJI, accent, proches, loin, clair } from "@/lib/fondProfil";
import { envoyer, lireProfilsPerso, MUR_MAX } from "@/components/atelier/nexusos/galerie";
import "@/components/atelier/nexusos/profilFabrique.css";

// 23 déc. (Brichel) : « En faire un profil ». Une collection (ou des images choisies) devient un profil complet : fonds larges
// composés, fond du téléphone, thème, couleur, images des widgets, mur d'inspiration. Aucune archive, aucun doublon : les images
// restent où elles sont, seuls les fonds composés sont envoyés. On choisit ici ; un fond s'ouvre à part pour le modifier.
const FONDS = 4, LUS = 28;
const uid = () => "w" + Math.random().toString(36).slice(2, 9);
const poser = (d) => window.dispatchEvent(new CustomEvent("nx-os-set", { detail: d }));
const STYLES = [["decoupe", "Découpé"], ["volet", "En volet"], ["plein", "Image seule"]];
const mini = async (f, extra = {}, tel = false, ech = 0.25) => { const im = await ouvrir(f.src, f.o.tour); if (!im) return ""; try { return (await composer(im, f.info, { ...f.o, ...extra }, { tel, ech })).toDataURL("image/jpeg", 0.84); } catch (_) { return ""; } };

function Fond({ f, tel = false }) {
  const [v, setV] = useState(""); const { style, coul, mot, tour } = f.o;
  useEffect(() => { let vif = true; mini(f, {}, tel).then((x) => vif && setV(x)); return () => { vif = false; }; }, [f.src, style, coul, mot, tour, tel]); // eslint-disable-line react-hooks/exhaustive-deps
  return v ? <img src={v} alt="" draggable="false" /> : <i className="pf-att" />;
}

export default function ProfilFabrique({ L, nom0 = "", onClose, dire }) {
  const [nom, setNom] = useState(nom0); const [F, setF] = useState(null); const [lus, setLus] = useState({}); const [ed, setEd] = useState(null); const [pick, setPick] = useState(null); const [iTel, setITel] = useState(0);
  const [th, setTh] = useState(""); const [prog, setProg] = useState(null); const [err, setErr] = useState(""); const vivant = useRef(true);
  const THEMES = useThemeList();
  useEffect(() => { vivant.current = true; return () => { vivant.current = false; }; }, []);
  useEffect(() => { const k = (e) => { if (e.key !== "Escape") return; e.stopImmediatePropagation(); if (pick) setPick(null); else if (ed != null) setEd(null); else if (!prog) onClose(); }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose, pick, ed, prog]);
  const defaut = (info, pris) => { const coul = info.coul.find((c) => pris.every((p) => loin(p.o.coul, c))) || info.coul[0]; return { style: info.style, coul, mot: kanjiPour(coul, pris.map((p) => p.o.mot)) }; };
  // lire les images, puis choisir les quatre qui font les plus beaux fonds : les personnages sur fond uni, les images larges, le reste
  useEffect(() => { (async () => {
    const A = L.slice(0, LUS); const R = []; let i = 0; const un = async () => { while (i < A.length && vivant.current) { const x = A[i++]; const im = await ouvrir(x.src); const info = im && lire(im); if (info) R.push({ src: x.src, info, w: im.width, h: im.height }); } };
    await Promise.all([un(), un(), un()]); if (!vivant.current) return;
    if (!R.length) { setErr("Ces images ne se laissent pas lire d'ici."); setF([]); return; }
    const note = (r) => ({ decoupe: 3, plein: 2.4, volet: 2 }[r.info.style]) + Math.min(1, Math.max(r.w, r.h) / 1200) + (r.info.style === "plein" ? r.w / 1920 - 0.7 : 0);
    const ordre = A.map((x) => R.find((r) => r.src === x.src)).filter(Boolean).sort((a, b) => note(b) - note(a)); const G = [];
    ordre.forEach((r) => { if (G.length < FONDS) G.push({ ...r, id: uid(), o: defaut(r.info, G) }); });
    setLus(Object.fromEntries(R.map((r) => [r.src, r]))); setF(G);
  })(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const acc = useMemo(() => (F?.length ? accent(F.map((f) => ({ coul: [f.o.coul, ...f.info.coul] }))) : "#c9a227"), [F]);
  const choixT = useMemo(() => (F?.length ? proches(acc, THEMES) : []), [acc, THEMES, F]); const theme = th || choixT[0]?.key;
  const maj = (id, o) => setF((G) => G.map((f) => (f.id === id ? { ...f, o: { ...f.o, ...o } } : f)));
  const ajouter = async (src) => { setPick(null); let r = lus[src]; if (!r) { const im = await ouvrir(src); const info = im && lire(im); if (!info) return setErr("Cette image ne se laisse pas lire d'ici."); r = { src, info, w: im.width, h: im.height }; } const f = { ...r, id: uid(), o: defaut(r.info, F) }; setF((G) => [...G, f]); };
  const tel = F?.length ? F[iTel % F.length] : null;

  const creer = async () => {
    if (!F?.length || prog) return; setErr(""); const N = F.length + 1; setProg([0, N]); const U = []; const base = (nom.trim() || "profil").normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase().slice(0, 30);
    const faire = async (f, t) => { const im = await ouvrir(f.src, f.o.tour); if (!im) return null; const b = await enFichier(await composer(im, f.info, f.o, { tel: t })); return b ? envoyer(b, `fond-${base}${t ? "-tel" : ""}.jpg`) : null; };
    try { for (const f of F) { const u = await faire(f, false); if (u) U.push(u); if (!vivant.current) return; setProg([U.length, N]); }
      const uT = await faire(tel, true); if (!U.length) throw new Error("envoi");
      const src = L.map((x) => x.src); const p = (i) => src[i % src.length]; const tour = (i, n) => [...new Set(Array.from({ length: Math.min(n, src.length) }, (_, k) => p(i + k)))];
      const pages = [[{ id: uid(), t: "horloge", v: "affiche", s: "m", police: "serif", fond: "img", fimg: p(1) }, { id: uid(), t: "holo", s: "s", forme: "pins", src: p(2), mt: "image", cadre: "remplir" }, { id: uid(), t: "radio", v: "disque", s: "s" }, { id: uid(), t: "photo", v: "mur", s: "l", imgs: tour(3, 6) }, { id: uid(), t: "raccourcis", v: "noms", s: "m", apps: ["manuscrit", "carnet", "alexandrie", "radio", "cinema", "@shop"] }],
        [{ id: uid(), t: "photo", s: "l", tour: "diapo", imgs: tour(9, 6) }, { id: uid(), t: "lecture", v: "etagere", s: "m" }, { id: uid(), t: "horloge", v: "calendrier", s: "l", fond: "img", fimg: p(0) }]];
      const n = (nom.trim() || "Mon profil").slice(0, 40);
      poser({ profils: [{ id: "p-m" + Date.now().toString(36), nom: n, sous: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" }), theme, calme: false, mur: { nom: n, imgs: src.slice(0, MUR_MAX) }, S: { img: "", acc: "", imgs: U.map((s) => ({ src: s, acc: "" })), imgP: uT || "", accPerso: acc, nu: false, mise: "bureau", dock: "n", plq: false, loupe: true, imgTour: "visite", pages } }, ...lireProfilsPerso()] });
      onClose(); dire?.(`« ${n} » est dans Habiller › Profils.`); window.__nxHabOng = "profils"; setTimeout(() => window.dispatchEvent(new Event("nx-os-habiller")), 500);
    } catch (_) { if (vivant.current) { setProg(null); setErr("Les fonds n'ont pas pu être envoyés. Rien n'a été créé, tu peux réessayer."); } }
  };

  const e = ed != null ? F?.find((f) => f.id === ed) : null;
  return createPortal(<div className="gl-ov pf-ov" onClick={(ev) => { if (ev.target === ev.currentTarget && !prog) onClose(); }}>
    <div className="pf" role="dialog" aria-label="En faire un profil" data-testid="pf">
      {e ? <Editeur f={e} maj={(o) => maj(e.id, o)} onRetour={() => setEd(null)} onRetirer={F.length > 1 ? () => { setF((G) => G.filter((x) => x.id !== e.id)); setEd(null); } : null} />
        : pick ? <><header><button onClick={() => setPick(null)} aria-label="Retour"><IoChevronBack size={20} /></button><b>{pick === "tel" ? "Le téléphone" : "Un fond de plus"}</b></header>
          <div className="pf-corps">{pick === "tel" ? <div className="pf-g haut">{F.map((f, i) => <button key={f.id} className={"pf-t" + (i === iTel ? " on" : "")} onClick={() => { setITel(i); setPick(null); }}><Fond f={f} tel /></button>)}</div>
            : <div className="pf-g haut">{L.filter((x) => !F.some((f) => f.src === x.src)).map((x) => <button key={x.src} className="pf-t" onClick={() => ajouter(x.src)}><img src={x.src} alt="" loading="lazy" /></button>)}</div>}</div></>
          : <><header><input value={nom} onChange={(ev) => setNom(ev.target.value)} placeholder="Le nom du profil" maxLength={40} aria-label="Le nom du profil" data-testid="pf-nom" /><button onClick={onClose} disabled={!!prog} aria-label="Fermer"><IoClose size={20} /></button></header>
            <div className="pf-corps">
              {!F ? <div className="pf-g" aria-busy="true">{[0, 1, 2, 3].map((i) => <span key={i} className="pf-t"><i className="pf-att" /></span>)}</div>
                : <div className="pf-fonds"><div className="pf-g">{F.map((f) => <button key={f.id} className="pf-t" onClick={() => setEd(f.id)} aria-label="Modifier ce fond" data-testid="pf-fond"><Fond f={f} /></button>)}
                  {F.length < 8 && L.length > F.length && <button className="pf-t plus" onClick={() => setPick("fond")} aria-label="Ajouter un fond" data-testid="pf-plus"><IoAdd size={26} /></button>}</div>
                  {tel && <button className="pf-t tel" onClick={() => setPick("tel")} aria-label="Le fond du téléphone" data-testid="pf-tel"><Fond f={tel} tel /><IoPhonePortraitOutline size={16} /></button>}</div>}
              {choixT.length > 0 && <div className="pf-th" role="radiogroup" aria-label="Le thème">{choixT.map((t) => { const [a, b] = t.swatch || []; return <button key={t.key} role="radio" aria-checked={theme === t.key} className={theme === t.key ? "on" : ""} style={{ "--a": a, "--b": b, "--c": clair(a || "#111111") ? "#15151a" : "#f3efe6" }} onClick={() => setTh(t.key)} data-testid="pf-theme"><i>{t.kanji}</i><span>{t.name}</span></button>; })}</div>}
              {err && <p className="pf-err" role="alert">{err}</p>}
            </div>
            <footer>{prog ? <div className="gl-prog"><i style={{ width: Math.round((prog[0] / prog[1]) * 100) + "%" }} /><span>{prog[0]} / {prog[1]}</span></div> : <button className="gl-go" onClick={creer} disabled={!F?.length} data-testid="pf-creer">Créer le profil</button>}</footer></>}
    </div>
  </div>, document.body);
}

// modifier un fond, à part : on touche, on voit le résultat juste au-dessus
function Editeur({ f, maj, onRetour, onRetirer }) {
  const peut = f.info.uni > 0.35; const [m, setM] = useState({}); const { style, coul, mot } = f.o;
  useEffect(() => { let vif = true; STYLES.filter(([k]) => k !== "decoupe" || peut).forEach(([k]) => mini(f, { style: k }, false, 0.12).then((x) => vif && setM((o) => ({ ...o, [k]: x })))); return () => { vif = false; }; }, [f.src, coul, mot, f.o.tour]); // eslint-disable-line react-hooks/exhaustive-deps
  // redressée, l'image peut devenir large : elle prend alors tout le fond
  const tourner = async () => { const t = ((f.o.tour || 0) + 1) % 4; const im = await ouvrir(f.src, t); if (im) maj({ tour: t, ...(style === "decoupe" ? {} : { style: im.width > im.height * 1.2 ? "plein" : "volet" }) }); };
  return (<><header><button onClick={onRetour} aria-label="Retour" data-testid="pf-retour"><IoChevronBack size={20} /></button><b>Ce fond</b><button onClick={tourner} aria-label="Tourner l'image" data-testid="pf-tourner"><IoRefresh size={19} /></button>{onRetirer && <button className="txt" onClick={onRetirer} data-testid="pf-retirer">Retirer</button>}</header>
    <div className="pf-corps ed" data-testid="pf-editeur"><div className="pf-t grand"><Fond f={f} /></div><div className="pf-reg">
      <div className="pf-st" role="radiogroup" aria-label="Mise en page">{STYLES.filter(([k]) => k !== "decoupe" || peut).map(([k, l]) => <button key={k} role="radio" aria-checked={style === k} className={style === k ? "on" : ""} onClick={() => maj({ style: k })} data-testid={"pf-style-" + k}><span>{m[k] && <img src={m[k]} alt="" />}</span>{l}</button>)}</div>
      {style !== "plein" && <><div className="pf-co" role="radiogroup" aria-label="Couleur">{[...new Set([...f.info.coul, coul])].map((c) => <button key={c} role="radio" aria-checked={c === coul} className={c === coul ? "on" : ""} style={{ background: c }} onClick={() => maj({ coul: c })} aria-label={c} data-testid="pf-couleur" />)}<label aria-label="Une autre couleur"><IoAdd size={18} /><input type="color" value={coul} onChange={(e) => maj({ coul: e.target.value })} /></label></div>
        <div className="pf-ka" role="radiogroup" aria-label="Kanji"><button role="radio" aria-checked={!mot} className={"txt" + (!mot ? " on" : "")} onClick={() => maj({ mot: "" })}>Aucun</button>{KANJI.map(([k, l]) => <button key={k} role="radio" aria-checked={mot === k} className={mot === k ? "on" : ""} onClick={() => maj({ mot: k })} aria-label={l} data-testid="pf-kanji"><i>{k}</i><small>{l}</small></button>)}</div>
        <input className="pf-mot" value={KANJI.some((k) => k[0] === mot) ? "" : mot} onChange={(e) => maj({ mot: [...e.target.value].slice(0, 3).join("") })} placeholder="Ton propre signe, trois au plus" aria-label="Ton propre signe" /></>}
    </div></div></>);
}
