// La salle : être ensemble dans un Atelier, en direct (backend/salle.py). Une « voie » dit chez qui on parle : ma Station, celle d'un
// autre (?station=…), ou celle que mon titre de séjour ouvre (l'en-tête X-Visa, jamais dans une adresse).
import { useSyncExternalStore } from "react";
import { api } from "@/lib/api";

export const voie = ({ station = "", cle = "" } = {}) => {
  const c = (x = {}) => ({ ...x, params: { ...(station ? { station } : {}), ...(x.params || {}) }, headers: { ...(cle ? { "X-Visa": cle } : {}), ...(x.headers || {}) } });
  return { station, cle, id: cle || station || "moi", get: (u, x) => api.get(u, c(x)).then((r) => r.data), post: (u, b, x) => api.post(u, b ?? {}, c(x)).then((r) => r.data), put: (u, b, x) => api.put(u, b ?? {}, c(x)).then((r) => r.data), del: (u, x) => api.delete(u, c(x)).then((r) => r.data) };
};
// le Salon : la discussion de tous les membres, dans la même langue que les autres (backend/salon.py)
const vs = voie(), au = (u) => u.replace("/salle/", "/salon/");
export const SALON = { ...vs, id: "salon", salon: true, get: (u, x) => vs.get(au(u), x), post: (u, b, x) => vs.post(au(u), b, x), put: (u, b, x) => vs.put(au(u), b, x), del: (u, x) => vs.del(au(u), x) };
export const dit = (e, d) => { const x = e?.response?.data?.detail; return typeof x === "string" ? x : d; };
const dodo = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = Math.random().toString(36).slice(2, 12);

class Salle {
  // ce que je fais, dit tout de suite aux autres (la rangée de l'escouade)
  dis(ou) { this.ou = ou; if (!this.e.la || this.ouDit === ou) return; this.ouDit = ou; this.dire("ou", { t: ou }); this.maj({ presents: this.e.presents.map((p) => (p.pid === this.e.moi ? { ...p, ou } : p)) }); }
  constructor() { this.v = null; this.e = this.vide(); this.f = new Set(); this.h = {}; this.g = 0; this.file = []; this.t = 0; this.ou = ""; }
  vide() { return { la: false, moi: "", rang: 0, presents: [], ecran: null, mains: [], video: null, vocal: {}, vocalOk: false, seq: -1, fini: "" }; }
  abonner = (f) => { this.f.add(f); return () => this.f.delete(f); };
  lire = () => this.e;
  maj(x) { this.e = { ...this.e, ...x }; this.f.forEach((f) => f()); }
  sur(t, f) { (this.h[t] = this.h[t] || new Set()).add(f); return () => this.h[t].delete(f); }
  crier(t, ev) { (this.h[t] || []).forEach((f) => { try { f(ev); } catch (x) { console.error(x); } }); }
  // entrer : une seule salle à la fois ; la même voie ne se rejoint pas deux fois
  entrer(v) { if (this.v?.id === v.id && this.e.fini === "") return; this.partir(); this.v = v; this.ouDit = null; this.maj(this.vide()); this.boucle(++this.g); }
  partir() { if (!this.v) return; const v = this.v; this.g++; this.v = null; this.file = []; v.post("/salle/partir").catch(() => {}); this.maj(this.vide()); }
  async boucle(g) {
    let rate = 0;
    while (g === this.g) {
      try {
        const v = this.v, d = await v.get("/salle/attendre", { params: { depuis: this.e.seq, c: MOI, ou: this.ou }, timeout: 40000 });
        if (g !== this.g) return; rate = 0;
        if (d.seq < this.e.seq) { this.maj({ seq: -1 }); continue; } // le serveur a redémarré : on reprend du début
        this.maj({ la: true, moi: d.moi, rang: d.rang, presents: d.presents, ecran: d.ecran, mains: d.mains || (d.main ? [d.main] : []), video: d.video ? (this.e.video && this.e.video.id === d.video.id && Math.abs(d.video.t - this.e.video.t) < 0.01 && d.video.joue === this.e.video.joue ? this.e.video : { ...d.video, recu: Date.now() - d.video.age * 1000 }) : null, vocal: d.vocal || {}, vocalOk: !!d.vocal, seq: d.seq, fini: "" });
        d.evts.forEach((ev) => { if (ev.t === "ou" && typeof ev.d?.t === "string") this.maj({ presents: this.e.presents.map((p) => (p.pid === ev.de ? { ...p, ou: ev.d.t.slice(0, 40) } : p)) }); this.crier(ev.t, ev); });
      } catch (e) {
        if (g !== this.g) return; const s = e?.response?.status;
        if (s === 423) { this.maj({ ...this.vide(), fini: "porte" }); return; }
        if (s === 403 || s === 404 || s === 401) { this.maj({ ...this.vide(), fini: "visa" }); this.crier("fini", {}); return; }
        this.maj({ la: false }); await dodo(Math.min(8000, 700 * 2 ** rate++));
      }
    }
  }
  // les petits gestes partent groupés, toutes les 90 ms au plus
  dire(t, d, a) { if (!this.e.la) return; this.file.push({ t, d, ...(a ? { a } : {}) }); if (!this.t) this.t = setTimeout(() => this.vider(), 90); }
  // un envoi à la fois : les gestes arrivent dans l'ordre où ils ont été faits
  async vider() { const L = this.file.splice(0, 60), v = this.v; if (!v || !L.length) { this.t = 0; return; } try { await v.post("/salle/envoyer", { c: MOI, evts: L }); } catch (e) { this.crier("refus", { m: dit(e, "") }); } this.t = 0; if (this.file.length) this.t = setTimeout(() => this.vider(), 20); }
  maintenant(t, d, a) { return this.v.post("/salle/envoyer", { c: MOI, evts: [{ t, d, ...(a ? { a } : {}) }] }); }
  get c() { return MOI; }
}
export const salle = new Salle();
export const useSalle = () => useSyncExternalStore(salle.abonner, salle.lire);
if (typeof window !== "undefined") { window.__nxSalle = salle;
  window.addEventListener("pagehide", () => { const v = salle.v; if (!v) return; try { fetch(`${api.defaults.baseURL}/salle/partir${v.station ? `?station=${v.station}` : ""}`, { method: "POST", keepalive: true, headers: { ...(v.cle ? { "X-Visa": v.cle } : { Authorization: `Bearer ${localStorage.getItem("sx_token") || ""}` }) } }); } catch (_) { /* rien */ } }); }

// les titres de séjour gardés sur cet appareil : l'accès rapide de celui qui n'a pas de Station
const K = "nx_visas";
let garde = []; // si le navigateur refuse de garder, le visa vaut au moins pour cette visite
export const mesVisas = () => { try { const L = JSON.parse(localStorage.getItem(K) || "[]"); return [...garde.filter((x) => !L.some((y) => y.cle === x.cle)), ...L]; } catch (_) { return garde; } };
export const garderVisa = (x) => { garde = [x, ...garde.filter((y) => y.cle !== x.cle)]; try { localStorage.setItem(K, JSON.stringify([x, ...mesVisas().filter((y) => y.cle !== x.cle)].slice(0, 30))); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nx-visas")); };
export const oublierVisa = (cle) => { garde = garde.filter((y) => y.cle !== cle); try { localStorage.setItem(K, JSON.stringify(mesVisas().filter((y) => y.cle !== cle))); } catch (_) { /* rien */ } };
