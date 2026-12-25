/**
 * Checks the texts of the 14 languages: npm run check:i18n
 *  - every language has the keys and list lengths of the English text, and no others
 *  - the same {placeholders} in every language
 *  - no English sentence left in a translation
 *  - no text that the code no longer uses
 *  - every page of the route tree has its name and file, and every language its three text files
 *  - no visible text written in the components instead of the text files
 *  - wording rules: no response time that OLIVED has not approved, one name per category
 * Exits with 1 and a list when something is wrong.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import ts from "typescript";

const root = join(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const locales = [...read("src/i18n/config.ts").match(/locales\s*=\s*\[([^\]]+)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const problems = [];
const fail = (text) => problems.push(text);

async function load(path) {
  // The texts use one helper (plural), only inside functions that are not run here.
  const source = read(path).replace(/^import \{ (\w+) \} from .*$/m, "const $1 = () => '';");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return (await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`)).default;
}
function flatten(value, path = "", out = new Map()) {
  if (value !== null && typeof value === "object") for (const [k, v] of Object.entries(value)) flatten(v, path ? `${path}.${k}` : k, out);
  else out.set(path, value);
  return out;
}

const sets = {
  dictionary: "src/i18n/dictionaries",
  copy: "src/content/copy",
  topics: "src/content/topics",
  studio: "src/lib/studio/i18n/messages",
};
const texts = {};

// Names of products, olive varieties and places, and figures: the same in other languages.
const SAME_IN_ENGLISH = /^[^a-z]*$|OLIVED|ORZETA|Marasca|Dorica|Signature|@|https?:|Sun · Grove|Chemlali|Rue Saltianya|\d L \(|^Private label · \{country\}$/;

for (const [set, folder] of Object.entries(sets)) {
  texts[set] = {};
  for (const l of locales) {
    if (!existsSync(join(root, folder, `${l}.ts`))) fail(`${set}: the file of ${l} is missing`);
    else texts[set][l] = flatten(await load(`${folder}/${l}.ts`));
  }
  const en = texts[set].en;
  for (const l of locales.filter((x) => x !== "en")) {
    const own = texts[set][l] ?? new Map();
    for (const [key, english] of en) {
      const text = own.get(key);
      if (text === undefined && SAME_IN_ENGLISH.test(english)) continue;
      if (text === undefined) fail(`${set}/${l}: ${key} is missing (English would be shown)`);
      else if (typeof english === "string") {
        if (text.trim() === "" && english.trim() !== "") fail(`${set}/${l}: ${key} is empty`);
        const marks = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
        if (marks(text) !== marks(english)) fail(`${set}/${l}: ${key} has {${marks(text)}} instead of {${marks(english)}}`);
        if (text === english && english.split(/\s+/).length >= 4 && !SAME_IN_ENGLISH.test(english)) fail(`${set}/${l}: ${key} is still in English: "${english.slice(0, 70)}"`);
      }
    }
    for (const key of own.keys()) if (!en.has(key)) fail(`${set}/${l}: ${key} does not exist in English`);
  }
}

// ----- Keys the code no longer uses: a name that appears nowhere outside the text files -----
const files = (dir) =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
const isText = (f) => Object.values(sets).some((folder) => f.startsWith(`${folder}/`) && !f.endsWith("index.ts"));
const sources = files("src").filter((f) => !isText(f));
const words = new Set(sources.flatMap((f) => read(f).match(/[\w-]+/g) ?? []));
for (const set of ["dictionary", "copy", "topics"]) {
  const unused = new Set();
  for (const key of texts[set].en.keys()) {
    const parts = key.split(".").filter((p) => !/^\d+$/.test(p));
    const missing = parts.find((p) => !words.has(p) && !p.includes(" "));
    if (missing) unused.add(key.slice(0, key.indexOf(missing) + missing.length));
  }
  for (const key of unused) fail(`${set}: ${key} is not used`);
}

// ----- Pages -----
const pages = files("src/app/[lang]").filter((f) => f.endsWith("/page.tsx")).map((f) => f.slice("src/app/[lang]".length, -"/page.tsx".length) || "/");
for (const [, path] of read("src/lib/routes.ts").matchAll(/(?:nav|page|unlisted|topic)\("(\/[^"]*)"/g)) {
  const found = pages.some((p) => p === path || new RegExp(`^${p.replace(/\[[^\]]+\]/g, "[^/]+")}$`).test(path));
  if (!found) fail(`routes: ${path} has no page`);
}

// ----- Visible text written in the code (the Studio's administration is in English on purpose) -----
for (const f of sources.filter((x) => x.endsWith(".tsx") && (x.startsWith("src/app/[lang]") || x.startsWith("src/components/")) && !x.includes("/studio/"))) {
  const tree = ts.createSourceFile(f, read(f), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node) => {
    const text = ts.isJsxText(node)
      ? node.text
      : ts.isJsxAttribute(node) && /^(alt|title|aria-label)$/.test(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer)
        ? node.initializer.text
        : "";
    const own = text.replace(/\b(OLIVED|ORZETA|Studio|Oléa Conseil|TTS|SGS|Tunisian Testing Service|Monastir|International Olive Council|Office National de l'Huile|ONH|EU Organic|USDA Organic|PDF|DOC|A4|Esc|Ctrl K|olived\.tn\/studio|orzeta\.com)\b/g, "");
    if (/\p{L}{2,}/u.test(own)) fail(`${f}:${tree.getLineAndCharacterOfPosition(node.getStart()).line + 1}: text in the code: "${text.trim().slice(0, 60)}"`);
    ts.forEachChild(node, visit);
  };
  visit(tree);
}

// ----- Wording -----
const DELAY = /\b(24|48)\s*(h\b|-?\s*(business|working|hour|heure|Stunde|hora|ore|uur|saat|час|時間|시간|小時|ساعة))|(24|48)\s*(時間|시간|小時)|(٢٤|24|48)\s*ساعة/i;
for (const [set, all] of Object.entries(texts)) {
  for (const [l, map] of Object.entries(all)) for (const [key, text] of map) if (typeof text === "string" && DELAY.test(text)) fail(`${set}/${l}: ${key} promises a delay: "${text.slice(0, 80)}"`);
}
for (const l of locales) {
  const page = texts.copy[l]?.get("routes.packagedDistributors.name");
  const category = texts.dictionary[l]?.get("common.categories.distributor");
  if (page !== category) fail(`wording/${l}: the distribution page is "${page}" and its category "${category}"`);
}

// ----- Simplified Chinese is written from the traditional texts -----
try {
  execFileSync(process.execPath, [join(root, "scripts/zh-hans.mjs"), "--check"], { stdio: "pipe" });
} catch (error) {
  fail(String(error.stderr).trim());
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s) in ${locales.length} languages`);
  process.exit(1);
}
console.log(`${locales.length} languages checked: ${Object.entries(texts).map(([s, t]) => `${t.en.size} ${s}`).join(", ")} texts each, no problem found`);
