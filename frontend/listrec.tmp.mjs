import { QUETES } from "./src/data/equipe/quetes.js";
import { recompenseDe, nomDe, SORTES } from "./src/lib/recompenses.js";
const rows = QUETES.map((q) => { const r = recompenseDe(q, null); return [q.titre, q.type || "", r ? SORTES[r.type] : "—", r ? nomDe(r) : "—", (q.recompense||{}).souvenir || ""]; });
console.log(JSON.stringify(rows));
