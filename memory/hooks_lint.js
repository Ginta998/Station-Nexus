const R = "/app/frontend/node_modules/react-scripts/node_modules/";
const { Linter } = require(R + "eslint");
const fs = require("fs"), path = require("path");
const linter = new Linter();
linter.defineParser("babel", require(R + "@babel/eslint-parser"));
linter.defineRules(Object.fromEntries(Object.entries(require(R + "eslint-plugin-react-hooks").rules).map(([k, v]) => ["react-hooks/" + k, v])));
const cfg = { parser: "babel", parserOptions: { requireConfigFile: false, ecmaVersion: 2022, sourceType: "module", babelOptions: { presets: [require.resolve("/app/frontend/node_modules/babel-preset-react-app/prod")] } }, rules: { "react-hooks/rules-of-hooks": "error" } };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
let n = 0;
for (const f of walk("/app/frontend/src")) {
  for (const m of linter.verify(fs.readFileSync(f, "utf8"), cfg, f)) if (m.severity === 2) { n++; console.log(f + ":" + m.line + " " + m.message.slice(0, 160)); }
}
console.log("erreurs:", n);
