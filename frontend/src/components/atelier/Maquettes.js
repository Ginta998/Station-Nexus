// Les maquettes : l'artefact des musiciens. Un morceau en travail, ses versions, et des retours posés à la seconde près.
// On compare deux versions sans perdre sa place, et on met un passage en boucle en le traçant sur l'onde.
// « Écouter ensemble » : quand quelqu'un est là, lecture, pause et position sont les mêmes pour tous.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoAdd, IoArrowBack, IoCheckmark, IoPause, IoPeopleOutline, IoPlay, IoTrashOutline, IoMicOutline, IoStop, IoRepeat, IoPaperPlaneOutline } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { salle, useSalle, voie, dit } from "@/lib/salle";
import { cp } from "@/components/compagnie/etat";
import { labConfirm } from "@/components/atelier/LabDialog";
import "./maquettes.css";

const mmss = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, "0")}`;
const BARRES = 200;
export async function formeDe(f) { // la forme d'onde, calculée ici : le serveur ne décode rien
  const C = window.AudioContext || window.webkitAudioContext; const c = new C(); try { const b = await c.decodeAudioData(await f.arrayBuffer()); const d = b.getChannelData(0), n = Math.max(1, Math.floor(d.length / BARRES)), P = []; let max = 0.01; for (let i = 0; i < BARRES; i++) { let m = 0; for (let j = i * n; j < (i + 1) * n; j += 16) m = Math.max(m, Math.abs(d[j] || 0)); P.push(m); max = Math.max(max, m); } return { duree: b.duration, pics: P.map((x) => Math.round(x / max * 100)) }; } finally { c.close(); }
}
const TYPES = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", aac: "audio/aac", flac: "audio/flac", ogg: "audio/ogg", webm: "audio/webm" };

export const typeSon = (f) => { const ct = (f.type || "").split(";")[0]; return Object.values(TYPES).includes(ct) || /^audio\/(x-|mp3|wave)/.test(ct) ? ct : TYPES[(f.name || "").split(".").pop().toLowerCase()] || ct; };

export function Lecteur({ m, vers, v, retours, noter, onRetour, onFait, onEffacer, hote, place, versions, outils, cote }) {
  const [bcl, setBcl] = useState(place.current.bcl || null); const bR = useRef(bcl); bR.current = bcl; const tire = useRef(null);
  const a = useRef(null); const [src, setSrc] = useState(""); const [joue, setJoue] = useState(false); const [t, setT] = useState(0); const [ens, setEns] = useState(false); const [txt, setTxt] = useState(""); const [ici, setIci] = useState(null); const [err, setErr] = useState(""); const S = useSalle(); const autres = S.presents.filter((p) => p.pid !== S.moi); const ensR = useRef(false); ensR.current = ens; const attend = useRef(null);
  const D = vers.duree || a.current?.duration || 1;
  useEffect(() => { let u = "", vie = true; setSrc(""); setT(0); setJoue(false); setErr(""); v.get(`/maquettes/${m.id}/son/${vers.id}`, { responseType: "blob", timeout: 120000 }).then((b) => { if (!vie) return; u = URL.createObjectURL(b); setSrc(u); }).catch((e) => setErr(e?.response?.status === 404 ? "Cette version n'est plus là." : "Le son n'arrive pas. Vérifie ta connexion, puis rouvre la maquette.")); return () => { vie = false; if (u) URL.revokeObjectURL(u); }; }, [m.id, vers.id, v]);
  // en changeant de version, on reste au même endroit du morceau, et la lecture continue
  useEffect(() => { const x = a.current; return () => { place.current = { t: x.currentTime || place.current.t || 0, joue: !x.paused, ens: ensR.current, bcl: bR.current }; }; }, [place]);
  useEffect(() => { if (place.current.ens) setEns(true); }, [place]);
  useEffect(() => { if (!joue || !bcl) return undefined; const i = setInterval(() => { const x = a.current; if (x && (x.currentTime >= bcl[1] || x.currentTime < bcl[0] - 0.4)) x.currentTime = bcl[0]; }, 30); return () => clearInterval(i); }, [joue, bcl]);
  const dire = (x) => { if (ensR.current && salle.e.la) salle.dire("ecoute", { m: m.id, v: vers.id, titre: m.titre, t: a.current?.currentTime || 0, joue: !a.current?.paused, ...x }); };
  const jouer = (p, auto) => { const x = a.current; if (!x) return; if (p) x.play().catch(() => { if (auto) toast("Touche lecture pour écouter avec les autres"); }); else x.pause(); };
  const aller = (s, auto) => { const x = a.current; if (!x) return; x.currentTime = Math.max(0, Math.min(D, s)); setT(x.currentTime); if (!auto) dire({ t: x.currentTime }); };
  useEffect(() => salle.sur("ecoute", ({ d }) => { if (d.m !== m.id) return; if (d.v !== vers.id) { onRetour?.("version", d.v); return; } setEns(true); const x = a.current; if (!x || !x.src) { attend.current = d; return; } if (Math.abs(x.currentTime - d.t) > 0.35) aller(d.t, true); if (d.joue && x.paused) jouer(true, true); if (!d.joue && !x.paused) jouer(false); }), [m.id, vers.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const h = (e) => { if (/input|textarea/i.test(e.target.tagName) || e.target.isContentEditable || e.code !== "Space" || !a.current) return; e.preventDefault(); basculer(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }); // eslint-disable-line react-hooks/exhaustive-deps
  const basculer = () => { const p = a.current.paused; jouer(p); dire({ joue: p }); };
  const L = retours.filter((r) => r.v === vers.id); const act = L.filter((r) => !r.fait && Math.abs(r.t - t) < 2.5).pop();
  const deposer = async (e) => { e.preventDefault(); if (!txt.trim()) return; try { await v.post(`/maquettes/${m.id}/retours`, { v: vers.id, t: ici ?? t, texte: txt.trim() }); setTxt(""); setIci(null); onRetour?.("lire"); } catch (er) { toast.error(dit(er, "Le retour n'est pas parti")); } };
  // toucher l'onde : aller là ; glisser dessus : mettre ce passage en boucle
  const ou = (e) => { const r = tire.current?.r || e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(D, (e.clientX - r.left) / r.width * D)); };
  const bas = (e) => { if (e.button || e.target.closest("button")) return; tire.current = { r: e.currentTarget.getBoundingClientRect(), x: e.clientX, id: e.pointerId }; tire.current.t = ou(e); };
  const bouge = (e) => { const d = tire.current; if (!d || (!d.on && Math.abs(e.clientX - d.x) < 9)) return; if (!d.on) { d.on = true; try { e.currentTarget.setPointerCapture(d.id); } catch (_) { /* rien */ } } const x = ou(e); setBcl([Math.min(d.t, x), Math.max(d.t, x)]); };
  const haut = (e) => { const d = tire.current; tire.current = null; if (!d) return; if (!d.on) { aller(d.t); if (bR.current && (d.t < bR.current[0] || d.t > bR.current[1])) setBcl(null); return; } const x = bR.current; if (!x || x[1] - x[0] < 0.4) setBcl(null); else aller(x[0]); };
  const pct = (x) => `${Math.min(100, x / D * 100)}%`;
  return <><div className="mq-studio"><audio ref={a} src={src || undefined} preload="auto" onPlay={() => setJoue(true)} onPause={() => setJoue(false)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onEnded={() => { if (bcl) { aller(bcl[0]); jouer(true); } else dire({ joue: false }); }} onLoadedMetadata={() => { const d = attend.current; attend.current = null; if (d) { aller(d.t, true); if (d.joue) jouer(true, true); return; } const p = place.current; if (p.t) aller(Math.min(p.t, (a.current.duration || p.t) - 0.05), true); if (p.joue) jouer(true, true); place.current = {}; if (ensR.current) dire({ joue: !!p.joue }); }} />
    {versions}
    {err ? <p role="alert">{err}</p> : <div className="mq-piste"><p className="mq-act" aria-live="polite">{act ? <><b>{act.nom}</b> {act.texte}</> : ""}</p>
      <div className={"mq-onde" + (src ? "" : " charge")} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={() => { tire.current = null; }} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(D)} aria-valuenow={Math.round(t)} aria-valuetext={mmss(t)} onKeyDown={(e) => { if (e.key === "ArrowRight") aller(t + 5); if (e.key === "ArrowLeft") aller(t - 5); }} data-testid="mq-onde">
        {bcl && <span className="mq-boucle" style={{ left: pct(bcl[0]), width: pct(bcl[1] - bcl[0]) }} />}
        {(vers.pics?.length ? vers.pics : Array(BARRES).fill(30)).map((p, i, A) => <i key={i} className={i / A.length < t / D ? "lu" : ""} style={{ height: Math.max(2, p) + "%" }} />)}<span className="mq-tete" style={{ left: pct(t) }} />
        {L.map((r) => <button key={r.id} className={"mq-pt" + (r.fait ? " fait" : "") + (act?.id === r.id ? " on" : "")} style={{ left: `clamp(16px,${pct(r.t)},calc(100% - 16px))` }} onClick={() => aller(r.t)} aria-label={`${r.nom}, à ${mmss(r.t)}`}>{r.nom[0]}</button>)}</div></div>}
    <div className="mq-barre"><button className="mq-joue" onClick={basculer} disabled={!src} aria-label={joue ? "Pause" : "Lecture"} data-testid="mq-joue">{joue ? <IoPause size={34} /> : <IoPlay size={34} />}</button><p><b>{mmss(t)}</b> <span>{mmss(D)}</span></p>
      {bcl && <button className="mq-lien" onClick={() => setBcl(null)} data-testid="mq-boucle"><IoRepeat size={21} />Arrêter la boucle</button>}<span className="mq-esp" />
      {autres.length > 0 && <button className={"mq-ens" + (ens ? " on" : "")} aria-pressed={ens} onClick={() => { const x = !ens; setEns(x); ensR.current = x; if (x) dire({}); }} data-testid="mq-ensemble"><IoPeopleOutline size={20} />{ens ? `Avec ${autres.map((p) => p.nom).join(", ")}` : "Écouter ensemble"}</button>}{outils}</div></div>
    <div className="mq-bas"><section>{(noter || L.length > 0) && <h3>Les retours</h3>}
    {noter && <form className="mq-dire" onSubmit={deposer}><label htmlFor="mq-r">À {mmss(ici ?? t)}</label><input id="mq-r" value={txt} maxLength={1000} onFocus={() => { if (ici == null) setIci(a.current?.currentTime || 0); }} onBlur={() => { if (!txt.trim()) setIci(null); }} onChange={(e) => setTxt(e.target.value)} placeholder="Ce que tu entends ici" data-testid="mq-retour" /><button disabled={!txt.trim()} data-testid="mq-deposer">Poser</button></form>}
    {L.length > 0 && <ul className="mq-ret">{L.map((r) => <li key={r.id} className={(r.fait ? "fait" : "") + (act?.id === r.id ? " on" : "")}><button onClick={() => aller(r.t)}>{mmss(r.t)}</button><p><b>{r.nom}</b> {r.texte}</p>{hote && <><button onClick={() => onFait(r)} aria-label={r.fait ? "Remettre à faire" : "C'est fait"} title={r.fait ? "Remettre à faire" : "C'est fait"}><IoCheckmark size={20} /></button><button onClick={() => onEffacer(r)} aria-label="Effacer ce retour"><IoTrashOutline size={18} /></button></>}</li>)}</ul>}</section>{cote}</div>
  </>;
}

function Une({ id, v, hote, noter, onRetour, fin }) {
  const place = useRef({}); const [survol, setSurvol] = useState(false);
  useEffect(() => { const g = (on) => window.dispatchEvent(new CustomEvent("nx-fen-grand", { detail: { k: "maquettes", on } })); if (hote) g(true); return () => { if (hote) g(false); }; }, [hote]);
  const [m, setM] = useState(null); const [vid, setVid] = useState(""); const [err, setErr] = useState(""); const [envoi, setEnvoi] = useState(""); const [mic, setMic] = useState(null); const M = useRef(null); const t = useRef(0);
  const lire = useCallback(() => v.get(`/maquettes/${id}`).then((d) => { setM((x) => (x && hote ? { ...d, titre: x.titre, paroles: x.paroles, tempo: x.tempo, ton: x.ton } : d)); setErr(""); }).catch((e) => setErr(dit(e, "La maquette ne s'ouvre pas"))), [id, v, hote]);
  useEffect(() => { lire(); const i = setInterval(lire, 10000); return () => clearInterval(i); }, [lire]);
  useEffect(() => () => { clearTimeout(t.current); try { M.current?.r.stop(); } catch (_) { /* rien */ } }, []);
  const garder = (x) => { const n = { ...m, ...x }; setM(n); clearTimeout(t.current); t.current = setTimeout(() => api.put(`/maquettes/${id}`, { titre: n.titre, paroles: n.paroles || "", tempo: n.tempo || "", ton: n.ton || "" }).catch((e) => toast.error(dit(e, "Pas enregistré"))), 600); };
  const ajouter = async (f, nom) => { if (!f) return; setEnvoi("Lecture du son…"); try { const o = await formeDe(f); const type = typeSon(f); const b = new FormData(); b.append("file", new File([f], f.name || "prise.webm", { type })); b.append("nom", nom || (f.name || "").replace(/\.[^.]+$/, "").slice(0, 80)); b.append("duree", String(o.duree)); b.append("pics", JSON.stringify(o.pics));
      const d = (await api.post(`/maquettes/${id}/versions`, b, { timeout: 600000, onUploadProgress: (e) => setEnvoi(`Envoi ${Math.round(e.loaded / (e.total || 1) * 100)} %`) })).data; setM((x) => ({ ...x, versions: d.versions })); setVid(d.versions[d.versions.length - 1].id); } catch (e) { toast.error(e?.response ? dit(e, "Le son n'est pas parti") : "Ce fichier ne se lit pas : essaie en MP3 ou en WAV"); } setEnvoi(""); };
  const prise = async () => { if (M.current) { M.current.r.stop(); return; } try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); const r = new MediaRecorder(s), L = []; r.ondataavailable = (e) => L.push(e.data); r.onstop = () => { s.getTracks().forEach((x) => x.stop()); clearInterval(M.current?.i); M.current = null; setMic(null); const ty = (r.mimeType || "audio/webm").split(";")[0]; ajouter(new File([new Blob(L, { type: ty })], `prise.${ty.includes("mp4") ? "m4a" : ty.includes("ogg") ? "ogg" : "webm"}`, { type: ty }), `Prise ${(m.versions.length || 0) + 1}`); }; r.start(); let n = 0; M.current = { r, i: setInterval(() => setMic(++n), 1000) }; setMic(0); } catch (_) { toast.error("Le micro n'est pas accessible. Autorise-le dans ton navigateur."); } };
  if (err) return <p role="alert">{err}</p>; if (!m) return <p>Ouverture…</p>;
  const vers = m.versions.find((x) => x.id === vid) || m.versions[m.versions.length - 1];
  const versions = m.versions.length > 0 && <div className="mq-vers" role="radiogroup" aria-label="Versions">{m.versions.map((x) => <button key={x.id} role="radio" aria-checked={x.id === vers.id} className={x.id === vers.id ? "on" : ""} onClick={() => setVid(x.id)}>{x.nom}</button>)}</div>;
  const choisir = <label className="mq-go"><IoAdd size={22} />{envoi || (m.versions.length ? "Nouvelle version" : "Choisir un son")}<input type="file" hidden accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg" disabled={!!envoi} onChange={(e) => { ajouter(e.target.files?.[0]); e.target.value = ""; }} data-testid="mq-fichier" /></label>;
  const micro = <button className={"mq-mic" + (mic != null ? " on" : "")} onClick={prise} disabled={!!envoi}>{mic != null ? <><IoStop size={20} />Arrêter, {mmss(mic)}</> : <><IoMicOutline size={21} />{m.versions.length ? "Une prise" : "Enregistrer une prise"}</>}</button>;
  const cote = hote ? <section><h3>Paroles et notes</h3><div className="mq-plus"><label>Tempo<input value={m.tempo || ""} maxLength={20} onChange={(e) => garder({ tempo: e.target.value })} placeholder="92" /></label><label>Tonalité<input value={m.ton || ""} maxLength={20} onChange={(e) => garder({ ton: e.target.value })} placeholder="La mineur" /></label></div>
      <textarea className="mq-par" aria-label="Paroles et notes" value={m.paroles || ""} onChange={(e) => garder({ paroles: e.target.value })} placeholder="Écris ici" />
      {vers && <button className="mq-lien" onClick={async () => { if (await labConfirm(`Retirer « ${vers.nom} » et ses retours ?`)) { const d = (await api.delete(`/maquettes/${id}/versions/${vers.id}`)).data; setVid(""); setM((x) => ({ ...x, versions: d.versions })); } }}><IoTrashOutline size={18} />Retirer cette version</button>}{fin}</section>
    : (m.paroles || m.tempo || m.ton) ? <section className="mq-lire">{m.paroles && <h3>Paroles</h3>}{(m.tempo || m.ton) && <p>{[m.tempo && `Tempo ${m.tempo}`, m.ton].filter(Boolean).join(", ")}</p>}{m.paroles && <p className="par">{m.paroles}</p>}</section> : null;
  const depot = hote ? { onDragOver: (e) => { if ([...(e.dataTransfer?.types || [])].includes("Files")) { e.preventDefault(); setSurvol(true); } }, onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setSurvol(false); }, onDrop: (e) => { e.preventDefault(); setSurvol(false); ajouter(e.dataTransfer.files?.[0]); } } : {};
  return <article className={"mq-une" + (survol ? " survol" : "")} {...depot}><header>{onRetour && <button className="mq-ret-b" onClick={onRetour} aria-label="Les maquettes" title="Les maquettes"><IoArrowBack size={24} /></button>}
    {hote ? <input className="mq-titre" value={m.titre} maxLength={160} onChange={(e) => garder({ titre: e.target.value })} aria-label="Titre" /> : <h2 className="mq-titre">{m.titre}</h2>}</header>
    {vers ? <Lecteur key={vers.id} m={m} vers={vers} v={v} place={place} versions={versions} outils={hote && <>{micro}<button type="button" className="mq-ens" onClick={() => cp.maj({ livrer: { type: "son", maquette: m, version: vers } })} data-testid="mq-livrer"><IoPaperPlaneOutline size={20} />Envoyer</button>{choisir}</>} cote={cote} retours={m.retours || []} noter={noter || hote} hote={hote} onRetour={(k, x) => (k === "version" ? setVid(x) : lire())} onFait={async (r) => { await api.put(`/maquettes/${id}/retours/${r.id}`, { fait: !r.fait }); lire(); }} onEffacer={async (r) => { await api.delete(`/maquettes/${id}/retours/${r.id}`); lire(); }} />
      : <><div className="mq-studio vide">{hote ? <><h3>Fais entendre une idée</h3><div>{choisir}{micro}</div></> : <h3>Pas encore de son ici</h3>}</div>{cote && <div className="mq-bas">{cote}</div>}</>}
  </article>;
}

const Onde = ({ m }) => { const x = m.versions[m.versions.length - 1]; return <span className="mq-mini" aria-hidden="true">{(x?.pics?.length ? x.pics.filter((_, i) => i % 5 === 0) : Array(40).fill(4)).map((p, i) => <i key={i} style={{ height: Math.max(6, p) + "%" }} />)}</span>; };
const Liste = ({ L, onOuvrir }) => <div className="mq-liste">{L.map((m, i) => <button key={m.id} style={{ "--n": i % 6 }} onClick={() => onOuvrir(m.id)} data-testid={`mq-${m.id}`}><Onde m={m} /><b>{m.titre}</b><small>{m.versions.length ? `${mmss(m.versions[m.versions.length - 1].duree)}, ${m.versions[m.versions.length - 1].nom}` : "Pas encore de son"}{m.retours ? `, ${m.retours} retour${m.retours > 1 ? "s" : ""}` : ""}</small></button>)}</div>;

// chez l'autre : écouter, selon son visa
export function EcouterMaquettes({ v, seule, noter }) {
  const [L, setL] = useState(null); const [id, setId] = useState(seule || null); const [err, setErr] = useState("");
  useEffect(() => { if (!seule) v.get("/maquettes").then((d) => setL(d.filter((m) => m.versions.length))).catch((e) => setErr(e?.response?.status === 403 ? "Gardées fermées par l'artiste." : "Les maquettes n'arrivent pas.")); }, [v, seule]);
  useEffect(() => salle.sur("ecoute", ({ d }) => { if (!seule && d.m !== id) toast(`« ${d.titre} » se joue en ce moment`, { id: "mq-ens", action: { label: "Écouter", onClick: () => setId(d.m) } }); }), [id, seule]);
  if (id) return <div className="mq"><Une id={id} v={v} noter={noter} onRetour={seule ? null : () => setId(null)} /></div>;
  if (err) return <p className="muted">{err}</p>; if (!L) return <p className="muted">Un instant…</p>;
  return L.length ? <div className="mq"><Liste L={L} onOuvrir={setId} /></div> : <p className="muted">Pas de maquette en ce moment.</p>;
}
// chez soi : l'artefact
export default function MaquettesView() {
  const v = useMemo(() => voie(), []); const [L, setL] = useState(null); const [id, setId] = useState(null); const [err, setErr] = useState("");
  const lire = useCallback(() => v.get("/maquettes").then((d) => { setL(d); setErr(""); }).catch(() => setErr("Tes maquettes n'arrivent pas. Vérifie ta connexion.")), [v]); useEffect(() => { if (!id) lire(); }, [id, lire]);
  const creer = async () => { try { const m = await v.post("/maquettes", { titre: "Sans titre" }); setId(m.id); } catch (e) { toast.error(dit(e, "La maquette n'est pas créée")); } };
  const retirer = async (m) => { if (await labConfirm(`Retirer « ${m.titre} », ses versions et ses retours ?`)) { await v.del(`/maquettes/${m.id}`); setId(null); } };
  return <section className="at-view mq" data-testid="maquettes">{id ? <><Une id={id} v={v} hote onRetour={() => setId(null)} fin={<button className="mq-lien" onClick={() => retirer(L?.find((x) => x.id === id) || { id, titre: "cette maquette" })}><IoTrashOutline size={18} />Retirer cette maquette</button>} /></>
    : <><h1>Que veux-tu faire écouter ?</h1><button className="mq-go" onClick={creer} data-testid="mq-neuve"><IoAdd size={21} />Nouvelle maquette</button>{err && <p role="alert">{err}</p>}{L?.length > 0 && <Liste L={L} onOuvrir={setId} />}</>}</section>;
}
