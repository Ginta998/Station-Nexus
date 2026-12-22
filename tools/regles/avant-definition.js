// Règle ESLint maison : une constante lue pendant le rendu AVANT sa ligne de définition fait planter la page en ligne
// (« Cannot access 'x' before initialization »), alors que l'aperçu ne le montre pas. On suit aussi les fonctions
// exécutées tout de suite (map, filter, useState, useMemo…), que la règle d'ESLint laisse passer.
const TOUT_DE_SUITE = new Set(["map", "filter", "find", "findIndex", "flatMap", "forEach", "some", "every", "reduce", "sort", "from", "useState", "useMemo", "useReducer"]);
const immediate = (fn) => {
  const p = fn.parent; if (!p || p.type !== "CallExpression") return false;
  if (p.callee === fn) return true;
  const c = p.callee; const n = c.type === "MemberExpression" ? c.property.name : c.name;
  return p.arguments.includes(fn) && TOUT_DE_SUITE.has(n);
};
module.exports = {
  meta: { type: "problem", schema: [] },
  create(ctx) {
    const src = ctx.sourceCode || ctx.getSourceCode();
    const voir = (scope) => {
      scope.variables.forEach((v) => {
        const d = v.defs[0]; if (!d || d.type !== "Variable" || d.parent.kind === "var") return;
        v.references.forEach((r) => {
          if (r.init || r.identifier.range[0] >= d.name.range[0]) return;
          let s = r.from; while (s && s !== v.scope) { if (s.type === "function" && !immediate(s.block)) return; s = s.upper; }
          ctx.report({ node: r.identifier, message: `« ${v.name} » est lu avant sa définition (ligne ${d.name.loc.start.line}) : la page plante en ligne.` });
        });
      });
      scope.childScopes.forEach(voir);
    };
    return { "Program:exit"() { voir(src.scopeManager.globalScope); } };
  },
};
