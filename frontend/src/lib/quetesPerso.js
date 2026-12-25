// Les quêtes créées dans la tour de contrôle (settings.quetes_perso) deviennent des quêtes comme les autres :
// chaque étape est une suite de répliques ; la dernière termine l'étape ; jusqu'à trois réponses possibles avant la dernière.
// Où on les trouve : Rei à l'Atelier, Inès depuis la bulle de la Station, Sayuri à la Sécurité, la tour ou les Paramètres.
export const LIEUX_HOTE = { rei: ["atelier"], ines: ["station"], sayuri: ["securite", "tour", "parametres"] };
const fini = (m, id) => (m.q || {})[id] === "fin";
export function convertir(p) {
  const c = p.cond || {};
  return {
    id: p.id, _perso: true, type: p.type || "secondaire", titre: p.titre, resume: p.resume, quand: p.quand || "", temp: p.temp || undefined,
    recompense: p.recompense && p.recompense.type !== "aucune" ? p.recompense : { type: "aucune", souvenir: (p.recompense || {}).souvenir || "" },
    need: (m) => (!c.who || ((m.talks || {})[c.who] || 0) >= (c.n || 0)) && (!c.apres || fini(m, c.apres)),
    steps: (p.steps || []).map((st, si) => {
      const L = st.lignes || []; const nodes = {}; const R = (st.reponses || []).map((r) => (typeof r === "string" ? { me: r, say: "" } : r));
      // une réplique peut changer selon un choix passé (si : { q: quête, c: réponse }) ; sinon, sa variante
      const dit = (l) => (l.si && l.si.q ? (c, m) => ((((m || {}).qc || {})[l.si.q]) === String(l.si.c) ? l.say : (l.sinon || l.say)) : l.say);
      L.forEach((l, i) => {
        const k = "l" + i; const last = i === L.length - 1;
        nodes[k] = { who: l.who || st.who, expr: l.expr || "neutre", say: dit(l), ...(l.ici ? { ici: true } : {}) };
        if (last) { nodes[k].fin = true; nodes[k].next = "@start"; }
        else if (i === L.length - 2 && R.length) {
          // chaque réponse est retenue (eq:q:<quête>:<n°>) et peut avoir sa propre réplique avant la dernière
          nodes[k].choices = R.map((r, ri) => ({ me: r.me, act: `eq:q:${p.id}:${ri}`, go: r.say ? `r${ri}` : "l" + (i + 1) }));
          R.forEach((r, ri) => { if (r.say) nodes[`r${ri}`] = { who: st.who, expr: l.expr || "neutre", say: r.say, next: "l" + (i + 1) }; });
        } else nodes[k].next = "l" + (i + 1);
      });
      return { who: st.who, where: LIEUX_HOTE[st.who] || ["station"], nodes: { a: { ...nodes.l0 }, ...Object.fromEntries(Object.entries(nodes).filter(([k]) => k !== "l0")) } };
    }),
  };
}
// les quêtes perso vivent dans la même liste que les autres : on les remplace à chaque lecture des réglages
export function synchroniser(QUETES, settings) {
  for (let i = QUETES.length - 1; i >= 0; i--) if (QUETES[i]._perso) QUETES.splice(i, 1);
  (settings?.quetes_perso || []).filter((p) => p.actif !== false).forEach((p) => { try { QUETES.push(convertir(p)); } catch (_) { /* une quête mal formée est ignorée */ } });
}
