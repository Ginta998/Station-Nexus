// Les maquettes : l'artefact des musiciens. Un morceau en travail, ses versions, et des retours posés à la seconde près.
// « Écouter ensemble » : quand quelqu'un est là, lecture, pause et position sont les mêmes pour tous.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoAdd, IoArrowBack, IoCheckmark, IoPause, IoPeopleOutline, IoPlay, IoTrashOutline, IoMicOutline, IoStop } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { salle, useSalle, voie, dit } from "@/lib/salle";
import { labConfirm } from "@/components/atelier/LabDialog";
import "./maquettes.css";

const mmss = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, "0")}`;
const BARRES = 200;
async function formeDe(f) { // la forme d'onde, calculée ici : le serveur ne décode rien
  const C = window.AudioContext || window.webkitAudioContext; const c = new C(); try { const b = await c.decodeAudioData(await f.arrayBuffer()); const d = b.getChannelData(0), n = Math.max(1, Math.floor(d.length / BARRES)), P = []; let max = 0.01; for (let i = 0; i < BARRES; i++) { let m = 0; for (let j = i * n; j < (i + 1) * n; j += 16) m = Math.max(m, Math.abs(d[j] || 0)); P.push(m); max = Math.max(max, m); } return { duree: b.duration, pics: P.map((x) => Math.round(x / max * 100)) }; } finally { c.close(); }
}
const TYPES = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", aac: "audio/aac", flac: "audio/flac", ogg: "audio/ogg", webm: "audio/webm" };

function Lecteur({ m, vers, v, retours, noter, onRetour, onFait, onEffacer, hote }) {
  const a = useRef(null); const [src, setSrc] = useState(""); const [joue, setJoue] = useState(false); const [t, setT] = useState(0); const [ens, setEns] = useState(false); const [txt, setTxt] = useState(""); const [ici, setIci] = useState(null); const [err, setErr] = useState(""); const S = useSalle(); const autres = S.presents.filter((p) => p.pid !== S.moi); const ensR = useRef(false); ensR.current = ens; const attend = useRef(null);
  const D = vers.duree || a.current?.duration || 1;
  useEffect(() => { let u = "", vie = true; setSrc(""); setT(0); setJoue(false); setErr(""); v.get(`/maquettes/${m.id}/son/${vers.id}`, { responseType: "blob", timeout: 120000 }).then((b) => { if (!vie) return; u = URL.createObjectURL(b); setSrc(u); }).catch((e) => setErr(e?.response?.status === 404 ? "Cette version n'est plus là." : "Le son n'arrive pas. Vérifie ta connexion, puis rouvre la maquette.")); return () => { vie = false; if (u) URL.revokeObjectURL(u); }; }, [m.id, vers.id, v]);
  const dire = (x) => { if (ensR.current && salle.e.la) salle.dire("ecoute", { m: m.id, v: vers.id, titre: m.titre, t: a.current?.currentTime || 0, joue: !a.current?.paused, ...x }); };
  const jouer = (p, auto) => { const x = a.current; if (!x) return; if (p) x.play().catch(() => { if (auto) toast("Touche lecture pour écouter avec les autres"); }); else x.pause(); };
  const aller = (s, auto) => { const x = a.current; if (!x) return; x.currentTime = Math.max(0, Math.min(D, s)); setT(x.currentTime); if (!auto) dire({ t: x.currentTime }); };
  useEffect(() => salle.sur("ecoute", ({ d }) => { if (d.m !== m.id) return; if (d.v !== vers.id) { onRetour?.("version", d.v); return; } setEns(true); const x = a.current; if (!x || !x.src) { attend.current = d; return; } if (Math.abs(x.currentTime - d.t) > 0.35) aller(d.t, true); if (d.joue && x.paused) jouer(true, true); if (!d.joue && !x.paused) jouer(false); }), [m.id, vers.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const h = (e) => { if (/input|textarea/i.test(e.target.tagName) || e.target.isContentEditable || e.code !== "Space" || !a.current) return; e.preventDefault(); basculer(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }); // eslint-disable-line react-hooks/exhaustive-deps
  const basculer = () => { const p = a.current.paused; jouer(p); dire({ joue: p }); };
  const L = retours.filter((r) => r.v === vers.id); const act = L.filter((r) => !r.fait && Math.abs(r.t - t) < 2.5).pop();
  const deposer = async (e) => { e.preventDefault(); if (!txt.trim()) return; try { await v.post(`/maquettes/${m.id}/retours`, { v: vers.id, t: ici ?? t, texte: txt.trim() }); setTxt(""); setIci(null); onRetour?.("lire"); } catch (er) { toast.error(dit(er, "Le retour n'est pas parti")); } };
  const surOnde = (e) => { const r = e.currentTarget.getBoundingClientRect(); aller((e.clientX - r.left) / r.width * D); };
  return <div className="mq-lect"><audio ref={a} src={src || undefined} preload="auto" onPlay={() => setJoue(true)} onPause={() => setJoue(false)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onEnded={() => dire({ joue: false })} onLoadedMetadata={() => { if (attend.current) { const d = attend.current; attend.current = null; aller(d.t, true); if (d.joue) jouer(true, true); } }} />
    <div className="mq-barre"><button className="mq-joue" onClick={basculer} disabled={!src} aria-label={joue ? "Pause" : "Lecture"} data-testid="mq-joue">{joue ? <IoPause size={30} /> : <IoPlay size={30} />}</button><b>{mmss(t)}</b><span>{mmss(D)}</span>
      {autres.length > 0 && <button className={"mq-ens" + (ens ? " on" : "")} aria-pressed={ens} onClick={() => { const x = !ens; setEns(x); ensR.current = x; if (x) dire({}); }} data-testid="mq-ensemble"><IoPeopleOutline size={20} />{ens ? `Avec ${autres.map((p) => p.nom).join(", ")}` : "Écouter ensemble"}</button>}</div>
    {err ? <p role="alert">{err}</p> : <div className={"mq-onde" + (src ? "" : " charge")} onClick={surOnde} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(D)} aria-valuenow={Math.round(t)} aria-valuetext={mmss(t)} onKeyDown={(e) => { if (e.key === "ArrowRight") aller(t + 5); if (e.key === "ArrowLeft") aller(t - 5); }} data-testid="mq-onde">
      {(vers.pics?.length ? vers.pics : Array(BARRES).fill(30)).map((p, i, A) => <i key={i} className={i / A.length < t / D ? "lu" : ""} style={{ height: Math.max(3, p) + "%" }} />)}
      {L.map((r) => <button key={r.id} className={"mq-pt" + (r.fait ? " fait" : "") + (act?.id === r.id ? " on" : "")} style={{ left: `${Math.min(99, r.t / D * 100)}%` }} onClick={(e) => { e.stopPropagation(); aller(r.t); }} aria-label={`${r.nom}, à ${mmss(r.t)}`}>{r.nom[0]}</button>)}</div>}
    <p className="mq-act" aria-live="polite">{act ? <><b>{act.nom}</b> {act.texte}</> : ""}</p>
    {noter && <form className="mq-dire" onSubmit={deposer}><label htmlFor="mq-r">À {mmss(ici ?? t)}</label><input id="mq-r" value={txt} maxLength={1000} onFocus={() => { if (ici == null) setIci(a.current?.currentTime || 0); }} onChange={(e) => setTxt(e.target.value)} placeholder="Ce que tu entends ici" data-testid="mq-retour" /><button disabled={!txt.trim()} data-testid="mq-deposer">Poser</button></form>}
    {L.length > 0 && <ul className="mq-ret">{L.map((r) => <li key={r.id} className={r.fait ? "fait" : ""}><button onClick={() => aller(r.t)}>{mmss(r.t)}</button><p><b>{r.nom}</b> {r.texte}</p>{hote && <><button onClick={() => onFait(r)} aria-label={r.fait ? "Remettre à faire" : "C'est fait"} title={r.fait ? "Remettre à faire" : "C'est fait"}><IoCheckmark size={20} /></button><button onClick={() => onEffacer(r)} aria-label="Effacer ce retour"><IoTrashOutline size={18} /></button></>}</li>)}</ul>}
  </div>;
}

function Une({ id, v, hote, noter, onRetour }) {
  const [m, setM] = useState(null); const [vid, setVid] = useState(""); const [err, setErr] = useState(""); const [envoi, setEnvoi] = useState(""); const [mic, setMic] = useState(null); const M = useRef(null); const t = useRef(0);
  const lire = useCallback(() => v.get(`/maquettes/${id}`).then((d) => { setM((x) => (x && hote ? { ...d, titre: x.titre, paroles: x.paroles, tempo: x.tempo, ton: x.ton } : d)); setErr(""); }).catch((e) => setErr(dit(e, "La maquette ne s'ouvre pas"))), [id, v, hote]);
  useEffect(() => { lire(); const i = setInterval(lire, 10000); return () => clearInterval(i); }, [lire]);
  useEffect(() => () => { clearTimeout(t.current); try { M.current?.r.stop(); } catch (_) { /* rien */ } }, []);
  const garder = (x) => { const n = { ...m, ...x }; setM(n); clearTimeout(t.current); t.current = setTimeout(() => api.put(`/maquettes/${id}`, { titre: n.titre, paroles: n.paroles || "", tempo: n.tempo || "", ton: n.ton || "" }).catch((e) => toast.error(dit(e, "Pas enregistré"))), 600); };
  const ajouter = async (f, nom) => { if (!f) return; setEnvoi("Lecture du son…"); try { const o = await formeDe(f); const ct = (f.type || "").split(";")[0]; const type = Object.values(TYPES).includes(ct) || /^audio\/(x-|mp3|wave)/.test(ct) ? ct : TYPES[(f.name || "").split(".").pop().toLowerCase()] || ct; const b = new FormData(); b.append("file", new File([f], f.name || "prise.webm", { type })); b.append("nom", nom || (f.name || "").replace(/\.[^.]+$/, "").slice(0, 80)); b.append("duree", String(o.duree)); b.append("pics", JSON.stringify(o.pics));
      const d = (await api.post(`/maquettes/${id}/versions`, b, { timeout: 600000, onUploadProgress: (e) => setEnvoi(`Envoi ${Math.round(e.loaded / (e.total || 1) * 100)} %`) })).data; setM((x) => ({ ...x, versions: d.versions })); setVid(d.versions[d.versions.length - 1].id); } catch (e) { toast.error(e?.response ? dit(e, "Le son n'est pas parti") : "Ce fichier ne se lit pas : essaie en MP3 ou en WAV"); } setEnvoi(""); };
  const prise = async () => { if (M.current) { M.current.r.stop(); return; } try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); const r = new MediaRecorder(s), L = []; r.ondataavailable = (e) => L.push(e.data); r.onstop = () => { s.getTracks().forEach((x) => x.stop()); clearInterval(M.current?.i); M.current = null; setMic(null); const ty = (r.mimeType || "audio/webm").split(";")[0]; ajouter(new File([new Blob(L, { type: ty })], `prise.${ty.includes("mp4") ? "m4a" : ty.includes("ogg") ? "ogg" : "webm"}`, { type: ty }), `Prise ${(m.versions.length || 0) + 1}`); }; r.start(); let n = 0; M.current = { r, i: setInterval(() => setMic(++n), 1000) }; setMic(0); } catch (_) { toast.error("Le micro n'est pas accessible. Autorise-le dans ton navigateur."); } };
  if (err) return <p role="alert">{err}</p>; if (!m) return <p>Ouverture…</p>;
  const vers = m.versions.find((x) => x.id === vid) || m.versions[m.versions.length - 1];
  return <article className="mq-une">{onRetour && <button className="mq-lien" onClick={onRetour}><IoArrowBack size={19} />Les maquettes</button>}
    {hote ? <input className="mq-titre" value={m.titre} maxLength={160} onChange={(e) => garder({ titre: e.target.value })} aria-label="Titre" /> : <h2 className="mq-titre">{m.titre}</h2>}
    {m.versions.length > 0 && <div className="mq-vers" role="radiogroup" aria-label="Versions">{m.versions.map((x) => <button key={x.id} role="radio" aria-checked={x.id === vers.id} className={x.id === vers.id ? "on" : ""} onClick={() => setVid(x.id)}>{x.nom}</button>)}</div>}
    {vers && <Lecteur key={vers.id} m={m} vers={vers} v={v} retours={m.retours || []} noter={noter || hote} hote={hote} onRetour={(k, x) => (k === "version" ? setVid(x) : lire())} onFait={async (r) => { await api.put(`/maquettes/${id}/retours/${r.id}`, { fait: !r.fait }); lire(); }} onEffacer={async (r) => { await api.delete(`/maquettes/${id}/retours/${r.id}`); lire(); }} />}
    {!vers && <p>{hote ? "Dépose un son, ou enregistre une idée au micro." : "Pas encore de son ici."}</p>}
    {hote && <><div className="mq-ajout"><label className="mq-go"><IoAdd size={21} />{envoi || (m.versions.length ? "Nouvelle version" : "Choisir un son")}<input type="file" hidden accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg" disabled={!!envoi} onChange={(e) => { ajouter(e.target.files?.[0]); e.target.value = ""; }} data-testid="mq-fichier" /></label><button className={"mq-mic" + (mic != null ? " on" : "")} onClick={prise} disabled={!!envoi}>{mic != null ? <><IoStop size={20} />Arrêter, {mmss(mic)}</> : <><IoMicOutline size={21} />Enregistrer une prise</>}</button></div>
      <div className="mq-plus"><label>Tempo<input value={m.tempo || ""} maxLength={20} onChange={(e) => garder({ tempo: e.target.value })} placeholder="92" /></label><label>Tonalité<input value={m.ton || ""} maxLength={20} onChange={(e) => garder({ ton: e.target.value })} placeholder="La mineur" /></label></div>
      <label className="mq-par">Paroles et notes<textarea value={m.paroles || ""} onChange={(e) => garder({ paroles: e.target.value })} /></label>
      {m.versions.length > 0 && <button className="mq-lien" onClick={async () => { if (await labConfirm(`Retirer « ${vers.nom} » et ses retours ?`)) { const d = (await api.delete(`/maquettes/${id}/versions/${vers.id}`)).data; setVid(""); setM((x) => ({ ...x, versions: d.versions })); } }}><IoTrashOutline size={18} />Retirer cette version</button>}</>}
    {!hote && (m.paroles || m.tempo || m.ton) && <div className="mq-lire">{(m.tempo || m.ton) && <p>{[m.tempo && `Tempo ${m.tempo}`, m.ton].filter(Boolean).join(", ")}</p>}{m.paroles && <p className="par">{m.paroles}</p>}</div>}
  </article>;
}

const Onde = ({ m }) => { const x = m.versions[m.versions.length - 1]; return <span className="mq-mini" aria-hidden="true">{(x?.pics?.length ? x.pics.filter((_, i) => i % 5 === 0) : Array(40).fill(8)).map((p, i) => <i key={i} style={{ height: Math.max(6, p) + "%" }} />)}</span>; };
const Liste = ({ L, onOuvrir }) => <div className="mq-liste">{L.map((m) => <button key={m.id} onClick={() => onOuvrir(m.id)} data-testid={`mq-${m.id}`}><Onde m={m} /><b>{m.titre}</b><small>{m.versions.length ? `${mmss(m.versions[m.versions.length - 1].duree)}, ${m.versions[m.versions.length - 1].nom}` : "Pas encore de son"}{m.retours ? `, ${m.retours} retour${m.retours > 1 ? "s" : ""}` : ""}</small></button>)}</div>;

// chez l'autre : écouter, selon son visa
export function EcouterMaquettes({ v, seule, noter }) {
  const [L, setL] = useState(null); const [id, setId] = useState(seule || null); const [err, setErr] = useState("");
  useEffect(() => { if (!seule) v.get("/maquettes").then(setL).catch((e) => setErr(e?.response?.status === 403 ? "Gardées fermées par l'artiste." : "Les maquettes n'arrivent pas.")); }, [v, seule]);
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
  return <section className="at-view mq" data-testid="maquettes">{id ? <><Une id={id} v={v} hote onRetour={() => setId(null)} />{L && <button className="mq-lien fin" onClick={() => retirer(L.find((x) => x.id === id) || { id, titre: "cette maquette" })}><IoTrashOutline size={18} />Retirer cette maquette</button>}</>
    : <><h1>Que veux-tu faire écouter ?</h1><button className="mq-go" onClick={creer} data-testid="mq-neuve"><IoAdd size={21} />Nouvelle maquette</button>{err && <p role="alert">{err}</p>}{L?.length > 0 && <Liste L={L} onOuvrir={setId} />}</>}</section>;
}
