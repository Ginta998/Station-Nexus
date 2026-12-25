// Le terminal du Voyage : les mots, les niveaux, les durées, et les petits calculs partagés.
// Les niveaux sont ceux du serveur (backend/voyage.py) : chacun contient les précédents.
import { playSfx } from "@/lib/sound";
import { faceUrl } from "@/data/equipe";
import { API } from "@/lib/api";

export const NIV = ["regard", "notes", "coulisses", "ensemble"];
export const NOMV = { regard: "Visiteur", notes: "Correspondant", coulisses: "Confident", ensemble: "Collaborateur" };
export const PIC = ["oeil", "plume", "rideau", "mains"];
export const PORTES = { hote: ["Ton Atelier", "T'écrire", "Tes coulisses", "Créer avec toi"], voy: ["Son Atelier", "Lui écrire", "Ses coulisses", "Créer ensemble"] };
export const DUR = [["24h", 864e5], ["7j", 6048e5], ["30j", 2592e6], ["resident", null]];
export const COURT = { "24h": "24 h", "7j": "7 jours", "30j": "30 jours", resident: "Résident" };
export const ARR = { futuriste: "Futuriste", pinceau: "Peinture", cozy: "Cozy", fantasy: "Fantasy", dark: "Dark fantasy" };
export const CX = [["lames", "Lames", "linear-gradient(165deg,#50565f,#2b2f35 45%,#1a1d21)"], ["fume", "Lames fumées", "linear-gradient(165deg,#2a2c33,#131418 50%,#08090b)"], ["cristal", "Cristal", "linear-gradient(170deg,#4a6078,#1b2633 55%,#0b1017)"], ["strates", "Strates", "linear-gradient(90deg,#15181d 62%,#e07a3c 62%)"], ["ceram", "Céramique", "linear-gradient(90deg,#2f4a46 62%,#c2643d 62%)"], ["holo", "Holo", "linear-gradient(90deg,#121318 55%,#b9a6ff 64%,#7fe0d6 76%,#ffd58a 88%,#ffb3c7)"], ["circuit", "Circuit", "linear-gradient(90deg,#0a1019 62%,#38d6ff 62%)"]];

// « d'Ada », « de Lina »
export const de = (n) => (/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(n || "") ? `d'${n}` : `de ${n}`);
export const rg = (k) => Math.max(0, NIV.indexOf(k));
export const dureeMs = (d) => (DUR.find((x) => x[0] === d) || DUR[1])[1];
export const calme = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
export function hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
export const porteDe = (slug) => "ABCD"[hash(slug) % 4] + String((hash(slug + "p") % 18) + 1).padStart(2, "0");
export const finDe = (d) => { const ms = dureeMs(d); return ms ? new Date(Date.now() + ms).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "sans limite"; };
export const phDuree = (d) => (d === "resident" ? "Sans limite, jusqu'à ce que le visa soit retiré." : `Jusqu'au ${finDe(d)}.`);
export const quand = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export const resteMs = (v) => (v?.fin ? new Date(v.fin).getTime() - Date.now() : Infinity);
export const mot = (m) => (m === Infinity ? "sans limite" : m <= 0 ? "expiré" : m < 1728e5 ? `${Math.max(1, Math.round(m / 36e5))} h` : `${Math.round(m / 864e5)} jours`);
export const actif = (v) => !!v && v.statut === "actif" && resteMs(v) > 0;
export function phrase(qui, niv, cote) {
  const L = cote === "hote" ? ["voir ton Atelier (mondes et fiches)", "te laisser des notes", "voir tes brouillons et tes manuscrits", "créer avec toi sur la table commune"]
    : ["voir son Atelier (mondes et fiches)", "lui laisser des notes", "voir ses brouillons et ses manuscrits", "créer avec elle ou lui sur la table commune"];
  const t = L.slice(0, rg(niv) + 1);
  return `${qui} ${qui === "Tu" ? "pourras" : "pourra"} ${t.length > 1 ? t.slice(0, -1).join(", ") + " et " + t[t.length - 1] : t[0]}.`;
}
// les couleurs d'une Station (registre) : un dégradé pour sa vignette et sa bannière
export const teintes = (s) => { const c = s?.couleurs?.length ? s.couleurs : ["#0b0d12", "#4a6078", "#c9d2dc"]; return { a: c[0], b: c[1] || c[0], c: c[2] || c[1] || c[0] }; };
export const fondDe = (s) => { const t = teintes(s); if (s?.bannUrl) return `linear-gradient(180deg, transparent 40%, ${t.a}cc), url(${JSON.stringify(s.bannUrl)})`; return `radial-gradient(120% 90% at 80% 10%, ${t.c}55, transparent 60%), linear-gradient(135deg, ${t.a}, ${t.b})`; };
// l'affiche d'une Station au registre : sa bannière si elle en a posé une, sinon ses couleurs
export const banniereUrl = (s) => (s?.banniere ? `${API}/voyage/banniere/${s.slug}?v=${s.banniere}` : "");
export const fondAffiche = (s) => (s?.banniere ? `url(${banniereUrl(s)})` : s?.bannUrl ? `url(${JSON.stringify(s.bannUrl)})` : fondDe(s));
export const sansAccent = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, " ").toUpperCase();
export const portrait = (qui, e = "sourire") => faceUrl(qui, e);

// les sons : le pack Crépuscule de la Station (Atelier Magicae), joués par le moteur de la Station (qui respecte le silence choisi)
export const son = (ev, o) => { try { playSfx("s-crepuscule", ev, o); } catch (_) { /* le son n'empêche jamais rien */ } };
export const sonScan = (dur, fin = dur) => { for (let i = 0; i < 7; i++) son("hover", { at: (dur * i) / 7, rate: 1.3 + i * 0.09, gain: 0.5, lp: 3200 }); son("grant", { at: fin, gain: 1.2 }); };
export const ARRSON = { futuriste: [0.5, 1200], pinceau: [0.75, 2200], cozy: [0.9, 2600], fantasy: [0.65, 1800], dark: [0.4, 900] };

// réduire une image importée (avant recadrage) : rien de lourd ne part au serveur
export function reduire(file, max) {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.85)); }; im.onerror = ko; im.src = r.result; };
    r.onerror = ko; r.readAsDataURL(file);
  });
}
