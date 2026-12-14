import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listCreations, posterUrl } from "@/lib/api";
import { imgSrc } from "@/lib/atelier";
import { isTemplate } from "@/lib/templates";
import { useAtelierMenu, PAGES, pageOn, entryLabel } from "@/components/atelier/groups";

// Les données des navigations de l'Atelier (le Hall, le Lanceur, l'Antre) : tes œuvres, tes fiches récentes, tes tâches, tes favoris.
// Les anciennes navigations (QG, Console, Bureau à widgets, Cristal) mènent à l'Antre.
export const navModeDe = (m) => (["qg", "console", "cristal", "bureau"].includes(m) ? "antre" : m || "hub");
const FAV_KEY = "nx-coque-fav";
const DEF_FAV = ["creations", "universes", "manuscrit", "tasks", "radio"];
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (_) { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* rien */ } };

export function useCoque(ctx) {
  const { at } = ctx;
  const [menu] = useAtelierMenu(at);
  const mods = at.config?.modules || [];
  const pages = useMemo(() => menu.entries.flatMap((e) => e.pages).filter((p) => PAGES[p] && (p.startsWith("@") || pageOn(p, mods))), [menu, mods]); // eslint-disable-line react-hooks/exhaustive-deps
  const artefacts = pages.filter((p) => PAGES[p].module && !["drive", "inbox", "tpl", "cock", "vis"].includes(PAGES[p].module));
  const folders = menu.entries.filter((e) => e.pages.length > 1 && !e.pages.includes("universes")).map((e) => ({ id: e.id, label: e.label || entryLabel(e), pages: e.pages.filter((p) => pages.includes(p)) })).filter((f) => f.pages.length > 1);
  const recents = useMemo(() => [...(at.items || [])].filter((i) => !i.fields?.folder && !isTemplate(i) && !i.fields?.vision && (i.title || i.image) && i.kind !== "scene")
    .sort((a, b) => String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || ""))).slice(0, 10), [at.items]);
  const ms = recents.find((i) => i.fields?.manuscrit) || (at.items || []).find((i) => i.fields?.manuscrit);
  const { data: creations = [] } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations() });
  const withPoster = creations.filter((c) => c.has_poster || c.poster);
  const posterOf = (c, w = 600) => (c ? posterUrl(c.id, c.updated_at, w) : "");
  const unis = [...(at.universes || [])].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  const inbox = (at.items || []).filter((i) => !i.universe_id && !i.fields?.template && !i.fields?.alexandrie && !i.fields?.vision).length;
  const todo = (at.tasks || []).filter((t) => !t.done);
  const [fav, setFavS] = useState(() => rd(FAV_KEY, DEF_FAV));
  const favs = fav.filter((p) => pages.includes(p)).slice(0, 10);
  const setFav = (l) => { setFavS(l); wr(FAV_KEY, l); };
  const toggleFav = (p) => setFav(fav.includes(p) ? fav.filter((x) => x !== p) : [...fav.filter((x) => pages.includes(x)), p].slice(-10));
  const imgOfItem = (i) => (i?.image ? imgSrc(i.image) : "");
  const coverOfUni = (u) => (u?.cover ? imgSrc(u.cover) : "");
  const openItem = (i) => ctx.open(i.id, i.kind);
  return { at, pages, artefacts, folders, recents, ms, creations, withPoster, posterOf, unis, inbox, todo, favs, fav, toggleFav, setFav, imgOfItem, coverOfUni, openItem };
}
