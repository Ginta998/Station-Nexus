import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { IoClose, IoChevronForward } from "react-icons/io5";
import { mesNotifs, notifsLues } from "@/lib/api";
import { useApp } from "@/context/AppContext";

// Le créateur voit tout de suite qu'on a commenté ses créations : un bandeau à l'arrivée, la liste au toucher.
// (Le téléphone et le mail préviennent aussi, côté serveur.)
const quand = (iso) => {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`;
};
export default function NotifsCreateur() {
  const { isAdmin, sfx } = useApp();
  const nav = useNavigate(); const qc = useQueryClient();
  const [ouvert, setOuvert] = useState(false);
  const { data } = useQuery({ queryKey: ["notifs"], queryFn: mesNotifs, enabled: !!isAdmin, refetchInterval: 60000, retry: false });
  const items = data?.items || [], n = data?.non_lues || 0;
  if (!isAdmin || !n) return null;
  const lire = async (id) => { try { await notifsLues(id); } catch (_) { /* hors ligne */ } qc.invalidateQueries({ queryKey: ["notifs"] }); };
  const aller = (it) => { sfx?.("select"); lire(it.id); setOuvert(false); nav(it.url); };
  const nouv = items.filter((i) => !i.lu);
  return (
    <div className="mx-5 md:mx-12 mt-3 border fade-up" data-testid="notifs-createur"
      style={{ background: "var(--bg-secondary)", borderColor: "var(--brand)", borderRadius: "var(--radius-base)", boxShadow: "0 10px 30px rgba(0,0,0,.25)" }}>
      <div className="flex items-center gap-3 px-3 py-2.5">
        <button onClick={() => { sfx?.("nav"); setOuvert(!ouvert); }} className="min-w-0 flex-1 text-left" aria-expanded={ouvert} data-testid="notifs-toggle">
          <p className="text-[10px] uppercase tracking-widest" style={{ color: "var(--brand)" }}>{n > 1 ? `${n} nouveautés pour toi` : "Une nouveauté pour toi"}</p>
          <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{nouv[0]?.title}</p>
          {nouv[0]?.body && <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>« {nouv[0].body} »</p>}
        </button>
        <button onClick={() => aller(nouv[0])} className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 whitespace-nowrap" data-testid="notifs-voir"
          style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Voir et répondre <IoChevronForward size={12} /></button>
        <button onClick={() => lire()} className="p-1" title="Tout marquer comme lu" aria-label="Tout marquer comme lu" style={{ color: "var(--text-secondary)" }} data-testid="notifs-lues"><IoClose size={18} /></button>
      </div>
      {ouvert && (
        <ul className="px-3 pb-3 flex flex-col gap-1.5" data-testid="notifs-liste">
          {items.slice(0, 12).map((it) => (
            <li key={it.id}>
              <button onClick={() => aller(it)} className="w-full text-left px-3 py-2 border" style={{ borderColor: it.lu ? "var(--border)" : "var(--brand)", borderRadius: "var(--radius-base)", opacity: it.lu ? 0.6 : 1 }}>
                <span className="block text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{it.title}</span>
                <span className="block text-xs truncate" style={{ color: "var(--text-secondary)" }}>« {it.body} » · {quand(it.at)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
