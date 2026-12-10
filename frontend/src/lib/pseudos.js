// Les pseudos interdits : la même liste que le serveur (backend/pseudos.py), à garder identiques.
// On lit le pseudo « à plat » pour déjouer les écritures détournées (accents, chiffres-lettres, séparateurs, lettres répétées).
const LEET = { 0: "o", 1: "i", "!": "i", "|": "i", 3: "e", "€": "e", 4: "a", "@": "a", 5: "s", $: "s", 7: "t", "+": "t", 8: "b", 9: "g", 6: "g", 2: "z" };
const DEDANS = ["hitler", "nazi", "fuhrer", "fhrer", "swastik", "svastik", "auschwitz", "siegheil", "heilhitler", "whitepower", "kukluxklan", "naziskin",
  "pedophil", "pedoporn", "zoophil", "porno", "hentai", "pussy", "penis", "vagin", "vulve", "clitoris", "couille", "testicul", "phallus",
  "fellation", "sodomi", "masturb", "orgasm", "ejacul", "sperm", "nichon", "nibard", "salope", "encul", "enkul", "niquetamere", "niktamere",
  "ntamere", "bougnoul", "nigger", "nigga", "negro", "youpin", "connard", "connasse", "fuck", "whore", "bitch", "slut", "cunt", "blowjob",
  "gangbang", "bukkake", "sexy", "sexe", "baiseur", "partouz", "branlett", "branleur", "suceu", "pipeuse", "bamboula", "tapette", "gouine",
  "enfoire", "batard", "pouffiasse", "boobs", "cumshot", "dildo", "godemich", "teub", "zgeg", "chibre", "foufoun", "nazbol"];
const MOTS = new Set(["ss", "kkk", "sa", "bite", "zob", "cul", "pd", "anal", "anus", "sex", "cock", "dick", "tit", "tits", "rape", "nazis", "pute",
  "putain", "fdp", "ntm", "nique", "niquer", "bz", "baise", "baiser", "chatte", "bouffon", "con", "conne", "negre", "neger", "pedo", "viol", "violeur", "adolf", "heil"]);
const CODES = /(^|\D)(14\W*88)(\D|$)/;
const plat = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[0-9!|€@$+]/g, (c) => LEET[c] || c);
const reduit = (s) => s.replace(/(.)\1+/g, "$1");
export function pseudoInterdit(nom) {
  const brut = String(nom || ""); if (!brut.trim()) return false;
  if (CODES.test(brut)) return true;
  const mots = plat(brut).split(/[^a-z]+/).filter(Boolean); const colle = mots.join(""), r = reduit(colle);
  if (DEDANS.some((x) => colle.includes(x) || r.includes(x))) return true;
  return mots.some((m) => [m, reduit(m), m.replace(/[sx]+$/, ""), m.replace(/e+$/, "")].some((v) => MOTS.has(v)));
}
