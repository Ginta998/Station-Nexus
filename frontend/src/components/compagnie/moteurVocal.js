// Le vocal, à deux ou en groupe (28 déc., Brichel). La voix va directement d'un appareil à l'autre : elle ne passe pas par la Station et rien n'est enregistré.
// Le serveur dit seulement qui est en vocal (backend/salle.py) et transmet la mise en relation. Le micro ne s'ouvre que sur un geste.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { salle, dit } from "@/lib/salle";
import { son } from "@/components/voyage/terminal/base";

const VIDE = { on: false, entre: false, muet: false, sansMicro: false, parle: {}, lien: {} };
let E = VIDE; const F = new Set();
const maj = (x) => { E = { ...E, ...x }; F.forEach((f) => f()); };
export const vocal = { lire: () => E, abonner: (f) => { F.add(f); return () => F.delete(f); } };
export const useVocal = () => useSyncExternalStore(vocal.abonner, vocal.lire);

const P = new Map(); // l'appareil de l'autre → { pid, pc, tr, son, vu… }
let flux = null, glace = [], ctx = null, moi = null, tic = 0, annonce = 0, essai = 0;
const piste = () => flux?.getAudioTracks()[0] || null;
const prenom = (pid) => (salle.e.presents.find((p) => p.pid === pid)?.nom || "Quelqu'un").split(" ")[0];

/* ---------- écouter qui parle ---------- */
const niveau = (stream) => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const n = ctx.createAnalyser(); n.fftSize = 512; const s = ctx.createMediaStreamSource(stream); s.connect(n); return { n, s, b: new Uint8Array(512), t: 0 }; } catch (_) { return null; } };
const fort = (x) => { if (!x) return false; x.n.getByteTimeDomainData(x.b); let e = 0; for (const v of x.b) e += (v - 128) ** 2; if (Math.sqrt(e / x.b.length) > 2.6) x.t = Date.now(); return Date.now() - x.t < 380; };
const lacher = (x) => { try { x?.s.disconnect(); } catch (_) { /* rien */ } };

/* ---------- un lien par personne ---------- */
const dire = (p, d) => salle.dire("signal", { ...d, v: p.c, g: p.g }, [p.pid]);
const etatLien = (p, l) => { if (p.lien === l) return; p.lien = l; maj({ lien: { ...E.lien, [p.pid]: l } }); };
async function proposer(p, refaire = false) {
  if (!p.offre || !["stable", "have-local-offer"].includes(p.pc.signalingState)) return;
  try { await p.pc.setLocalDescription(await p.pc.createOffer({ iceRestart: refaire })); dire(p, { s: p.pc.localDescription.toJSON() }); } catch (e) { console.error(e); }
}
const essayer = (p) => { p.essais++; p.depuis = Date.now(); if (p.offre) proposer(p, true); else dire(p, { refais: 1 }); };
// celui dont l'appareil porte le plus petit nom propose, l'autre répond : jamais deux propositions qui se croisent. « g » dit de quel essai on parle.
function lier(pid, c, g) {
  const pc = new RTCPeerConnection({ iceServers: glace }); const p = { pid, c, pc, offre: salle.c < c, g: g || Math.random().toString(36).slice(2, 8), attente: [], essais: 0, depuis: Date.now(), vu: Date.now(), lien: "" };
  P.set(c, p); etatLien(p, "cherche");
  p.son = new Audio(); p.son.autoplay = true;
  pc.ontrack = (e) => { const s = new MediaStream([e.track]); p.son.srcObject = s; p.son.play().catch(() => { p.bloque = true; }); lacher(p.niv); p.niv = niveau(s); };
  pc.onicecandidate = (e) => { if (e.candidate) dire(p, { k: e.candidate.toJSON() }); };
  pc.onconnectionstatechange = () => { const x = pc.connectionState; if (x === "connected") { p.essais = 0; p.dit = false; etatLien(p, "la"); } else if (x === "failed" || x === "disconnected") { p.depuis = Date.now() - (x === "failed" ? 60000 : 0); etatLien(p, "cherche"); } };
  if (p.offre) { p.tr = pc.addTransceiver("audio", { direction: "sendrecv" }); p.tr.sender.replaceTrack(piste()).catch(() => {}); proposer(p); }
  return p;
}
function delier(p) { P.delete(p.c); lacher(p.niv); try { p.son.pause(); p.son.srcObject = null; } catch (_) { /* rien */ } p.pc.onconnectionstatechange = null; p.pc.close(); if (![...P.values()].some((x) => x.pid === p.pid)) { const { [p.pid]: _, ...lien } = E.lien; maj({ lien }); } }
const enFile = (p, f) => { p.suite = (p.suite || Promise.resolve()).then(f).catch((e) => console.error("vocal", e)); };
function recevoir(ev) {
  const d = ev.d || {}; if (!E.on || d.v !== salle.c || !ev.c) return;
  let p = P.get(ev.c); if (salle.e.vocal[ev.de]?.c !== ev.c) return;
  // il a recommencé de zéro (sa page a été rechargée) : on repart avec lui
  if (p && !p.offre && d.s?.type === "offer" && d.g !== p.g && p.recu) { delier(p); p = null; }
  if (!p) p = lier(ev.de, ev.c, d.g);
  if (!p.offre) p.g = d.g || p.g; else if (d.g !== p.g && !d.refais) return;
  enFile(p, async () => {
    if (d.refais) { await proposer(p, true); return; }
    if (d.s) {
      if (d.s.type === "answer" && p.pc.signalingState !== "have-local-offer") return;
      await p.pc.setRemoteDescription(d.s); p.recu = true;
      if (d.s.type === "offer") { p.tr = p.pc.getTransceivers()[0]; p.tr.direction = "sendrecv"; await p.tr.sender.replaceTrack(piste()); await p.pc.setLocalDescription(await p.pc.createAnswer()); dire(p, { s: p.pc.localDescription.toJSON() }); }
      for (const k of p.attente.splice(0)) await p.pc.addIceCandidate(k).catch(() => {});
    }
    if (d.k) { if (p.pc.remoteDescription) await p.pc.addIceCandidate(d.k).catch(() => {}); else p.attente.push(d.k); }
  });
}

/* ---------- la liste du serveur commande : on se lie à ceux qui y sont, on lâche ceux qui n'y sont plus ---------- */
function suivre() {
  if (!E.on) return; const V = salle.e.vocal, t = Date.now(); if (!salle.v) { quitter(false); return; } if (!salle.e.la) return;
  const m = V[salle.e.moi];
  if (m && m.c !== salle.c && annonce && t - annonce > 3000) { quitter(false); toast("Le vocal continue sur ton autre appareil", { id: "cp-voc" }); return; }
  if (!m && annonce && t - annonce > 4000) { annonce = t; salle.dire("vocal", { on: true, muet: E.muet || E.sansMicro }); } // le serveur a redémarré : on se redit là
  Object.entries(V).forEach(([pid, x]) => { if (pid === salle.e.moi) return; const p = P.get(x.c); if (p) p.vu = t; else if (salle.c < x.c) lier(pid, x.c); });
  [...P.values()].forEach((p) => { const x = V[p.pid]; if (x && x.c !== p.c) delier(p); else if (!x && t - p.vu > (salle.e.presents.some((y) => y.pid === p.pid) ? 1500 : 5000)) delier(p); });
}
function battre() {
  suivre(); if (!E.on) return; const t = Date.now(), parle = {};
  if (!E.muet && fort(moi)) parle[salle.e.moi] = true;
  P.forEach((p) => { if (!salle.e.vocal[p.pid]?.muet && fort(p.niv)) parle[p.pid] = true;
    if (p.lien === "la" || t - p.depuis < 9000) return;
    if (p.essais < 2) essayer(p); else { p.depuis = t - 1000; if (t - (p.dernier || 0) > 30000) { p.dernier = t; essayer(p); } etatLien(p, "rate"); if (!p.dit) { p.dit = true; toast(`La voix de ${prenom(p.pid)} ne passe pas`, { id: "cp-voc-" + p.pid, description: "Son réseau ou le tien refuse le lien direct. Essayez en Wi-Fi.", duration: 12000 }); } } });
  const a = Object.keys(parle).sort().join(), b = Object.keys(E.parle).sort().join(); if (a !== b) maj({ parle });
}

/* ---------- entrer, couper, raccrocher ---------- */
async function ouvrirMicro() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("aucun");
  const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  s.getAudioTracks()[0].onended = () => { if (flux !== s) return; flux = null; brancher(); maj({ sansMicro: true }); dire1(); toast("Ton micro s'est arrêté", { id: "cp-voc-mic", description: "Touche le micro pour le rouvrir." }); };
  return s;
}
const brancher = () => { lacher(moi); moi = flux ? niveau(flux) : null; P.forEach((p) => p.tr?.sender.replaceTrack(piste()).catch(() => {})); };
const dire1 = () => salle.dire("vocal", { on: true, muet: E.muet || E.sansMicro });
const sansMicro = (e) => { toast.dismiss("cp-voc"); toast(e?.name === "NotAllowedError" ? "Ton micro est bloqué" : "Aucun micro trouvé", { id: "cp-voc-mic", description: e?.name === "NotAllowedError" ? "Tu entends les autres, mais ils ne t'entendent pas. Autorise le micro pour cette page dans ton navigateur, puis touche le micro." : "Tu entends les autres, mais ils ne t'entendent pas.", duration: 12000 }); };
export async function rejoindre() {
  if (E.on || E.entre || !salle.v) return; const n = ++essai; maj({ entre: true });
  if (!window.RTCPeerConnection) { maj({ entre: false }); toast.error("Ce navigateur ne sait pas faire de vocal"); return; }
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (_) { /* rien */ }
  let refus = null, s = null; const v = salle.v;
  const [g] = await Promise.all([v.get("/salle/relais").catch(() => null), ouvrirMicro().then((x) => { s = x; }).catch((e) => { refus = e; })]);
  const rendre = () => s?.getTracks().forEach((x) => x.stop());
  if (n !== essai || salle.v !== v) { rendre(); if (n === essai) maj({ entre: false }); return; }
  glace = g?.glace || []; flux = s; annonce = 0; maj({ on: true, entre: true, muet: false, sansMicro: !s, parle: {}, lien: {} });
  try { await salle.maintenant("vocal", { on: true, muet: !s }); } catch (e) { if (n === essai) { maj({ ...VIDE }); rendre(); flux = null; } toast.error(dit(e, "Le vocal n'a pas pu s'ouvrir")); return; }
  if (n !== essai) return;
  annonce = Date.now(); toast.dismiss("cp-voc"); maj({ entre: false }); moi = flux ? niveau(flux) : null; clearInterval(tic); tic = setInterval(battre, 130); son("grant", { gain: 0.7 }); if (refus) sansMicro(refus); suivre();
}
export async function basculer() {
  if (!E.on) return;
  if (!E.sansMicro) { const muet = !E.muet; if (piste()) piste().enabled = !muet; maj({ muet }); dire1(); return; }
  const n = essai; try { const s = await ouvrirMicro(); if (n !== essai || !E.on) { s.getTracks().forEach((x) => x.stop()); return; } flux = s; maj({ sansMicro: false, muet: false }); brancher(); dire1(); toast.dismiss("cp-voc-mic"); } catch (e) { sansMicro(e); }
}
export function quitter(dis = true) {
  essai++; const la = E.on; clearInterval(tic); tic = 0; annonce = 0; [...P.values()].forEach(delier); lacher(moi); moi = null; flux?.getTracks().forEach((x) => { x.onended = null; x.stop(); }); flux = null; maj({ ...VIDE });
  if (la && dis && salle.v) { salle.dire("vocal", { on: false }); son("close", { gain: 0.6 }); }
  const c = ctx; ctx = null; try { c?.close(); } catch (_) { /* rien */ }
}
// ceux qui sont en vocal, d'après le serveur
export const enVocal = (S) => Object.keys(S.vocal || {}).filter((k) => S.presents.some((p) => p.pid === k));

salle.sur("signal", recevoir);
salle.sur("vocal", ({ d, de, c }) => {
  const app = d.c || c; if (!d.on && P.has(app)) delier(P.get(app)); // il raccroche : on lâche tout de suite, il peut revenir proprement
  if (de === salle.e.moi) return;
  if (d.on && d.neuf && E.on) son("open", { gain: 0.5 });
  if (d.on && d.neuf && !E.on) { son("grant", { gain: 0.9 }); toast(d.premier ? `${d.nom.split(" ")[0]} t'appelle en vocal` : `${d.nom.split(" ")[0]} rejoint le vocal`, { id: "cp-voc", duration: d.premier ? 25000 : 6000, action: { label: "Rejoindre", onClick: () => rejoindre() } }); }
  if (!d.on) { if (E.on) son("close", { gain: 0.4 }); else if (!enVocal(salle.e).length) toast.dismiss("cp-voc"); }
});
salle.sur("fini", () => quitter(false));
salle.abonner(() => { if (E.on) suivre(); });
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => { if (E.on) quitter(false); });
  // un navigateur qui a refusé de jouer une voix la joue au premier geste
  window.addEventListener("pointerdown", () => { ctx?.resume?.(); P.forEach((p) => { if (p.bloque) { p.bloque = false; p.son.play().catch(() => { p.bloque = true; }); } }); }, true);
  window.__nxVocal = { P, lire: () => E };
}
