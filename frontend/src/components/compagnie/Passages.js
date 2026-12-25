// En rentrant dans son Atelier : qui est passé pendant ton absence. 25 déc. (Brichel : « les messages vont dans tous les sens ») :
// plus de panneau posé sur les widgets, une notification par personne, dans la cloche, avec le reste.
import { useEffect } from "react";
import { api } from "@/lib/api";
import { notifier } from "@/components/atelier/nexusos/systeme";

export default function Passages() {
  useEffect(() => { let vie = true, t; const libre = () => !document.documentElement.dataset.splash && !document.querySelector(".nxos-splash:not(.fin),.nxs2,.at-dem");
    api.get("/admin/voyage-passages").then((r) => { if (!Array.isArray(r.data) || !r.data.length) return;
      const go = () => { if (!vie) return; if (!libre()) { t = setTimeout(go, 500); return; }
        r.data.forEach((x) => notifier({ titre: x.nom, texte: x.faits.slice(0, 3).join(", "), cle: "pass-" + x.id, silence: r.data.length > 1 || x.faits.every((f) => /mot/.test(f)), ...(x.actif ? { app: "@discussion", vue: { fil: x.id } } : {}) }));
        if (r.data.length > 1) notifier({ titre: `${r.data.length} personnes sont passées`, texte: r.data.map((x) => x.nom).slice(0, 4).join(", "), cle: "pass" }); api.post("/admin/voyage-passages/vu").catch(() => {}); };
      t = setTimeout(go, 1800); }).catch(() => {}); return () => { vie = false; clearTimeout(t); }; }, []);
  return null;
}
