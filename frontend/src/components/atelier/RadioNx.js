import { useEffect, useRef, useState } from "react";
import { IoPlay, IoPause, IoPlaySkipBack, IoPlaySkipForward, IoStop, IoShuffle, IoHeart, IoTvOutline, IoVolumeMedium, IoInfinite, IoExpandOutline, IoArrowUndo, IoArrowRedo, IoLogoYoutube } from "react-icons/io5";
import { pressMenu } from "@/components/atelier/ContextMenu";
import "@/components/atelier/radioNx.css";

// La Radio de Nexus OS : l'appareil à disque (la baie, la plaque givrée, la ligne d'infos, l'écran holographique),
// ses touches tactiles, puis la bibliothèque (Tout · Vinyles · CD gravés · Favoris en chargeur). Sur le moteur de la Radio de la Station (useRadio).
const mmss = (x) => { x = Math.max(0, Math.floor(x || 0)); return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

export default function RadioNx({ r, artOf, coverOf, onFull, menuFor, onAdd }) {
  const cur = r.pl; const i = r.info || {}; const [holo, setHolo] = useState(false); const [vue, setVue] = useState("tout"); const [rot, setRot] = useState(0);
  const [fondAlb, setFondAlb] = useState(() => { try { return localStorage.getItem("nx-rx-fond") !== "theme"; } catch (_) { return true; } });
  // les touches : tactiles (verre sombre, d'origine) ou « Relief » (modelées par la lumière, d'après un kit « soft UI ») ; l'appareil ne change pas
  const [touches, setTouches] = useState(() => { try { return localStorage.getItem("nx-rx-touches") || "tactile"; } catch (_) { return "tactile"; } });
  useEffect(() => { try { localStorage.setItem("nx-rx-touches", touches); } catch (_) { /* rien */ } }, [touches]);
  useEffect(() => { try { localStorage.setItem("nx-rx-fond", fondAlb ? "album" : "theme"); } catch (_) { /* rien */ } }, [fondAlb]);
  const d = cur || r.list[0]; const art = cur ? artOf(cur, i.vid) : d ? coverOf(d) : "";
  const etat = !cur ? "stop" : r.playing ? "lecture" : "pause";
  const p = i.d ? Math.min(1, (i.t || 0) / i.d) : 0; const nOn = Math.round(p * 24);
  const [vol, setVol] = useState(r.vol ?? 80); useEffect(() => setVol(r.vol ?? 80), [r.vol]);
  const leds = useRef(null);
  const glisse = (e) => { if (!i.d || !leds.current) return; const b = leds.current.getBoundingClientRect(); const go = (x) => r.seek(Math.max(0, Math.min(1, (x - b.left) / b.width)) * i.d); go(e.clientX);
    const mv = (ev) => go(ev.clientX); const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); }; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); };
  const volb = (e) => { const b = e.currentTarget.getBoundingClientRect(); const v = Math.round(Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * 100); setVol(v); r.setVol(v); };
  const L = r.list.map((x, k) => ({ x, k })).filter(({ x }) => vue === "tout" || (vue === "vinyle" && x.forme !== "cd") || (vue === "cd" && x.forme === "cd"));
  const favs = r.list.filter((x) => x.fav).slice(0, 10); const f = favs[Math.min(rot, Math.max(0, favs.length - 1))];
  const n = favs.length; const st = 360 / Math.max(1, n); const rad = n < 3 ? 110 : Math.round(95 / Math.tan(Math.PI / n)) + 50;
  const col = (x) => x?.color || "#7b5cff";
  // le clip dans l'hologramme : le lecteur YouTube de la Radio vient se poser sur l'écran holographique, visible (jamais moins de 200 × 200)
  const [clip, setClip] = useState(false); const crt = useRef(null);
  useEffect(() => {
    const doc = document.documentElement; const off = () => { document.body.classList.remove("rd-clip"); };
    if (!(holo && clip && cur)) { off(); return undefined; }
    let raf = 0; const suivre = () => { const el = crt.current; if (el) { const b = el.getBoundingClientRect(); const ok = b.width >= 200 && b.height >= 200 && b.top >= 0 && b.bottom <= window.innerHeight;
      document.body.classList.toggle("rd-clip", ok); if (ok) { doc.style.setProperty("--rdx", b.left + "px"); doc.style.setProperty("--rdy", b.top + "px"); doc.style.setProperty("--rdw", b.width + "px"); doc.style.setProperty("--rdh", b.height + "px"); } }
      raf = requestAnimationFrame(suivre); };
    suivre(); return () => { cancelAnimationFrame(raf); off(); };
  }, [holo, clip, cur]);
  return (
    <div className="rx-hote" data-testid="radio-nx">
      <div className={"rx t-" + touches + (r.playing ? " joue tourne" : "") + (fondAlb && art ? " fa" : "") + (holo ? " holo" : "")}>
        {fondAlb && art && <div className="rx-fond"><i key={art} className="nv" style={{ backgroundImage: `url("${art}")` }} /></div>}
        <section className="rx-dev"><div className="rx-mod"><i className="rx-vis a" /><i className="rx-vis b" />
          <div className="rx-hd"><b className="rx-brand">NX<i>·</i>RADIO</b><span className="rx-grav">MOD.R/02 · DISC {String((r.list.findIndex((x) => x.id === d?.id) + 1) || 1).padStart(2, "0")}</span><span className={"rx-led " + etat}>{{ lecture: "LECTURE", pause: "PAUSE", stop: "STOP" }[etat]}</span></div>
          <div className="rx-emet" aria-hidden="true" />
          <div className="rx-scene">
            <div className="rx-pis" aria-hidden="true">{Array.from({ length: Math.min(12, i.n || 1) }, (_, j) => <i key={j} className={j === (i.i || 0) % 12 ? "on" : ""} />)}</div>
            <div className="rx-cadre"><div className="rx-bay" onClick={() => setHolo(true)}><i className="ev g" /><i className="ev d" />
              <div className="rx-disc" data-media style={{ "--dc": col(d) }}><i className="tr" /><i className="lab" style={art ? { backgroundImage: `url("${art}")` } : undefined} /></div>
              <i className="rx-scan" /><i className="re" />
              <div className="rx-plq"><small><span>{cur?.forme === "cd" ? "CD GRAVÉ" : "VINYLE"}</span><span>{cur ? "YT" : "RADIO"}</span></small><b>{d ? d.title : "Ta radio"}</b><em>{(i.author || d?.cat || "RADIO NEXUS").toUpperCase()}</em></div></div><i className="rx-loquet" aria-hidden="true" /></div>
            <div className="rx-ligne"><b>{cur ? i.title || cur.title : "Choisis un disque"}</b><span className="tps">-{mmss((i.d || 0) - (i.t || 0))}</span>
              <div className="rx-leds" ref={leds} onPointerDown={glisse} role="slider" aria-label="Position dans le son" tabIndex={0} aria-valuenow={Math.round(p * 100)}
                onKeyDown={(e) => { if (e.key === "ArrowRight") r.seek((i.t || 0) + 5); if (e.key === "ArrowLeft") r.seek(Math.max(0, (i.t || 0) - 5)); }}>{Array.from({ length: 24 }, (_, k) => <i key={k} className={k < nOn ? "on" : ""} />)}</div></div>
            <div className="rx-holo" aria-hidden={!holo}>
              <div className="rx-crt" ref={crt}><div className="vue">{art ? <div className="poch" style={{ backgroundImage: `url("${art}")` }} /> : <div className="info">PAS DE POCHETTE</div>}</div></div>
              <div className="bd"><div><b>{cur ? i.title || cur.title : "—"}</b><small>{cur ? `${cur.title}${i.author ? " · " + i.author : ""}` : ""}</small><div className="ch"><span>{cur?.forme === "cd" ? "CD" : "VINYLE"}</span>{cur && <span className="yt">YOUTUBE</span>}{i.n ? <span>PISTE {(i.i || 0) + 1}/{i.n}</span> : null}</div></div><div className="r"><b>-{mmss((i.d || 0) - (i.t || 0))}</b><span>{mmss(i.t)}</span></div></div>
              <div className="vues"><button className={clip ? "" : "on"} onClick={() => setClip(false)}>POCHETTE</button><button className={clip ? "on" : ""} onClick={() => setClip(true)} disabled={!cur} data-testid="rx-clip">CLIP</button><button className="pl" onClick={onFull} disabled={!cur} aria-label="Plein écran : la platine, le clip à la place de la pochette"><IoExpandOutline size={14} />PLEIN ÉCRAN</button><button className="fermer" onClick={(e) => { e.stopPropagation(); setHolo(false); }} aria-label="Fermer l'écran">✕ FERMER</button></div>
            </div>
          </div>
          <div className="rx-pad">
            <div className="rg"><button className="rx-t" onClick={r.stop} aria-label="Éjecter"><IoArrowUndo size={18} style={{ transform: "rotate(90deg)" }} /></button><button className="rx-t" onClick={r.prev} aria-label="Précédent" data-testid="rx-prev"><IoPlaySkipBack size={18} /></button>
              <button className="rx-t" onClick={() => r.seek(Math.max(0, (i.t || 0) - 10))} aria-label="Reculer de 10 secondes"><IoArrowUndo size={16} /><small>10 S</small></button>
              <button className="rx-t lec" onClick={() => (cur ? r.toggle() : r.list[0] && r.play(r.list[0]))} aria-label={r.playing ? "Pause" : "Lecture"} data-testid="rx-lec">{r.playing ? <IoPause size={20} /> : <IoPlay size={20} />}</button>
              <button className="rx-t" onClick={() => r.seek((i.t || 0) + 10)} aria-label="Avancer de 10 secondes"><IoArrowRedo size={16} /><small>10 S</small></button>
              <button className="rx-t" onClick={r.next} aria-label="Suivant" data-testid="rx-next"><IoPlaySkipForward size={18} /></button><button className="rx-t" onClick={r.stop} aria-label="Stop"><IoStop size={16} /></button></div>
            <div className="rg"><button className={"rx-t" + (r.shuffle ? " on" : "")} onClick={() => r.setShuffle(!r.shuffle)} aria-label="Aléatoire"><IoShuffle size={16} /><small>ALÉA</small></button>
              <button className={"rx-t" + (r.station ? " on" : "")} onClick={() => r.setStation(!r.station)} aria-label="Mode Station : enchaîne tes disques"><IoInfinite size={16} /><small>STATION</small></button>
              <button className={"rx-t" + (cur?.fav ? " on" : "")} disabled={!cur} onClick={() => cur && r.save(r.list.map((x) => (x.id === cur.id ? { ...x, fav: !x.fav } : x)))} aria-label="Disque favori"><IoHeart size={16} /><small>FAVORI</small></button>
              <button className={"rx-t" + (holo ? " on" : "")} onClick={() => setHolo(!holo)} aria-label="Afficher l'écran"><IoTvOutline size={16} /><small>ÉCRAN</small></button>
              <button className="rx-peau" onClick={() => setTouches(touches === "relief" ? "tactile" : "relief")} aria-label="Style des touches : tactiles ou en relief" data-testid="rx-touches">{touches === "relief" ? "TACTILE" : "RELIEF"}</button>
              <div className="rx-volb" role="slider" tabIndex={0} aria-label="Volume" aria-valuemin={0} aria-valuemax={100} aria-valuenow={vol} onPointerDown={volb}
                onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const v = Math.max(0, Math.min(100, vol + (e.key === "ArrowRight" ? 5 : -5))); setVol(v); r.setVol(v); } }}>
                <IoVolumeMedium size={16} /><span>{Array.from({ length: 14 }, (_, k) => <i key={k} className={k < Math.round(vol / 100 * 14) ? "on" : ""} style={{ height: `${30 + k * 5}%` }} />)}</span><b>{vol}</b></div></div>
          </div>
        </div></section>
        <section className="rx-bib"><div className="rx-top"><nav className="rx-tabs">{[["tout", "Tout"], ["vinyle", "Vinyles"], ["cd", "CD gravés"], ["fav", "Favoris"]].map(([k, l]) => <button key={k} className={vue === k ? "on" : ""} onClick={() => setVue(k)} data-testid={`rx-vue-${k}`}>{l}</button>)}</nav>
          <div className="rx-yt"><IoLogoYoutube size={18} /><button type="button" onClick={onAdd} data-testid="rx-ajout">Coller un lien</button></div></div>
          <div className="rx-zone">
            {vue === "fav" ? (n ? <>
              <div className="rx-h"><span>CHARGEUR · {n}/10</span><span>{f && cur?.id === f.id ? "DANS LE LECTEUR" : "PRÊT À CHARGER"}</span></div>
              <div className="rx-car"><div className="rx-ring" style={{ transform: `translateZ(-${rad}px) rotateY(${-rot * st}deg)` }}>{favs.map((x, k) => { const dist = Math.min(Math.abs(k - rot), n - Math.abs(k - rot)); return (
                <button key={x.id} className={"rx-ci" + (dist > 0 ? " loin" : "")} style={{ "--dc": col(x), transform: `rotateY(${k * st}deg) translateZ(${rad}px)` }} onClick={() => (k === rot ? r.play(x) : setRot(k))} aria-label={x.title}><span className="rx-dqf"><i style={{ backgroundImage: `url("${coverOf(x)}")` }} /></span></button>); })}</div></div>
              <div className="rx-cinfo"><b>{f?.title}</b><small>{f?.cat || (f?.forme === "cd" ? "CD gravé" : "Vinyle")}</small></div>
              <div className="rx-cnav"><button className="rx-key" onClick={() => setRot((rot - 1 + n) % n)} aria-label="Disque précédent"><IoPlaySkipBack size={16} /></button><button className="rx-charger" disabled={f && cur?.id === f.id} onClick={() => f && r.play(f)}>{f && cur?.id === f.id ? "DANS LE LECTEUR" : "CHARGER"}</button><button className="rx-key" onClick={() => setRot((rot + 1) % n)} aria-label="Disque suivant"><IoPlaySkipForward size={16} /></button></div>
            </> : <><div className="rx-h"><span>CHARGEUR · 0/10</span></div><p className="muted">Le cœur de l'appareil met le disque en favori : le chargeur en tient 10.</p></>)
              : L.length ? <><div className="rx-h"><span>RACK · {L.length} DISQUE{L.length > 1 ? "S" : ""}</span><span>TOUCHE POUR CHARGER</span></div>
                <div className="rx-rack">{L.map(({ x }) => (
                  <button key={x.id} className={"rx-it" + (cur?.id === x.id ? " ici" : "")} style={{ "--dc": col(x) }} onClick={() => r.play(x)} {...(menuFor ? pressMenu(menuFor(x)) : {})} data-testid={`rx-it-${x.id}`}>
                    <span className="vp"><span className="dq" /><span className="rx-pc gen" style={{ "--dc": col(x) }}><em>{x.title}</em>{coverOf(x) && <img className="rx-pc-im" src={coverOf(x)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />}</span></span>
                    <span className="cap"><b>{x.title}</b><small>{x.cat || (x.forme === "cd" ? `CD gravé${x.vids?.length ? ` · ${x.vids.length} titres` : ""}` : "Vinyle")}</small><span className="tag"><span>{x.forme === "cd" ? "CD" : "VINYLE"}</span>{/list=/.test(x.url || "") && <span>YOUTUBE · SYNCHRO</span>}{cur?.id === x.id && <span className="ici">DANS LE LECTEUR</span>}</span></span>
                  </button>))}</div></> : <p className="muted">Rien ici pour l'instant. Colle un lien YouTube pour ajouter un disque.</p>}
            <div className="rx-pied"><span className="rx-cred">MUSIQUE : TES PLAYLISTS YOUTUBE — ET LES ALBUMS DE LA STATION</span><div className="rx-sw">FOND<span><button className={fondAlb ? "on" : ""} onClick={() => setFondAlb(true)}>ALBUM</button><button className={fondAlb ? "" : "on"} onClick={() => setFondAlb(false)}>THÈME</button></span></div></div>
          </div>
        </section>
      </div>
    </div>
  );
}
