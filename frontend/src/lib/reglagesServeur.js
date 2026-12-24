// 24 déc. (Brichel : « je mets Final Fantasy, ça s'enregistre pas ») : le serveur n'accepte, pour les sons et le démarrage, que des
// identifiants courts en a-z, 0-9 et « _ ». Un son de jeux (« p:sfx-ffxiv/navigation.mp3 »), un pack (« p-ffxiv », « s-piano ») ou une
// scène masquée (1) étaient jetés sans un mot. On les écrit donc dans son alphabet à l'envoi, et on les relit à l'arrivée.
import SP from "@/data/sonsPrives.json";
const VERS = {}, DEPUIS = {};
SP.packs.forEach((p) => p.files.forEach((f, i) => { const c = `p__${p.key.replace(/-/g, "__")}__${String(i).padStart(2, "0")}`; VERS["p:" + f] = c; DEPUIS[c] = "p:" + f; }));
const CHAMPS = ["demarrage", "branchements", "launch_sounds"];
const tirets = (s) => (/^[a-z][a-z0-9_-]*$/.test(s) ? s.replace(/-/g, "__") : s);
const ecrit = (v) => { if (v === true || typeof v === "number") return v ? "oui" : ""; const s = String(v ?? ""); return VERS[s] || tirets(s); };
const lu = (v) => DEPUIS[v] || (typeof v === "string" && /^[a-z][a-z0-9_]*$/.test(v) ? v.replace(/__/g, "-") : v);
const passe = (o, val, cle) => { if (!o || typeof o !== "object") return o; const n = { ...o };
  CHAMPS.forEach((c) => { if (n[c] && typeof n[c] === "object") n[c] = Object.fromEntries(Object.entries(n[c]).map(([k, v]) => [cle(k), val(v)]).filter(([, v]) => v !== "")); }); return n; };
export const versServeur = (o) => passe(o, ecrit, tirets);
export const depuisServeur = (o) => passe(o, lu, (k) => k.replace(/__/g, "-"));
