/**
 * Puts the tools that read an uploaded label into public/label-tools: the PDF reader (pdf.js) and the text
 * recognition (Tesseract) with its languages. They are served from this site, so a label never leaves the
 * visitor's browser to be read. Copied from node_modules before `npm run dev` and `npm run build`; not in git.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const modules = join(root, "node_modules");
const out = join(root, "public", "label-tools");
const LANGUAGES = ["eng", "fra", "deu", "spa", "ita", "por", "nld", "tur", "ara", "rus", "jpn", "kor", "chi_tra", "chi_sim"];

function copy(from, to) {
  const source = join(modules, from);
  const target = join(out, to);
  if (statSync(source).isDirectory()) {
    for (const name of readdirSync(source)) if (statSync(join(source, name)).isFile()) copy(`${from}/${name}`, `${to}/${name}`);
    return;
  }
  if (existsSync(target) && statSync(target).size === statSync(source).size) return;
  mkdirSync(join(target, ".."), { recursive: true });
  cpSync(source, target);
}

// The "legacy" build also runs in browsers a few years old, such as Safari on most iPhones.
copy("pdfjs-dist/legacy/build/pdf.worker.min.mjs", "pdf/pdf.worker.min.mjs");
for (const folder of ["cmaps", "standard_fonts", "wasm", "iccs"]) copy(`pdfjs-dist/${folder}`, `pdf/${folder}`);
copy("tesseract.js/dist/tesseract.min.js", "ocr/tesseract.min.js");
copy("tesseract.js/dist/worker.min.js", "ocr/worker.min.js");
for (const kind of ["", "-simd", "-relaxedsimd"]) copy(`tesseract.js-core/tesseract-core${kind}-lstm.wasm.js`, `ocr/tesseract-core${kind}-lstm.wasm.js`);
for (const l of LANGUAGES) copy(`@tesseract.js-data/${l}/4.0.0_best_int/${l}.traineddata.gz`, `ocr/${l}.traineddata.gz`);
