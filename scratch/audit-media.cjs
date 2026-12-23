const fs = require("fs");
const path = require("path");

const MEDIA_EXT = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".ico",
  ".mp4", ".webm", ".mov", ".m4v",
]);
const CODE_EXT = new Set([
  ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".css", ".scss", ".json", ".html",
]);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const publicDir = path.resolve("public");
const mediaFiles = walk(publicDir).filter((f) =>
  MEDIA_EXT.has(path.extname(f).toLowerCase())
);
const codeFiles = walk(path.resolve("src"))
  .concat(
    ["next.config.mjs", "next.config.js", "next.config.ts"]
      .filter((f) => fs.existsSync(f))
      .map((f) => path.resolve(f))
  )
  .filter((f) => CODE_EXT.has(path.extname(f).toLowerCase()));

let corpus = "";
const dynamicHits = [];
const backtickRe = /`[^`]*\/(images|videos)\/[^`]*`/g;

for (const cf of codeFiles) {
  const txt = fs.readFileSync(cf, "utf8");
  corpus += `\n/* ${cf} */\n${txt}`;
  const matches = txt.match(backtickRe);
  if (matches) {
    for (const m of matches) {
      dynamicHits.push(`${path.relative(process.cwd(), cf)}: ${m}`);
    }
  }
}

const lowCorpus = corpus.toLowerCase();
const used = [];
const unused = [];

for (const mf of mediaFiles) {
  const normRel = path.relative(publicDir, mf).split(path.sep).join("/");
  const bytes = fs.statSync(mf).size;
  if (lowCorpus.includes(normRel.toLowerCase())) {
    used.push({ path: normRel, bytes });
  } else {
    unused.push({ path: normRel, bytes });
  }
}

// Check if any unused filename alone appears anywhere in code (to catch relative imports / string concat)
const maybeReferenced = [];
const strictlyUnused = [];
for (const u of unused) {
  const base = path.basename(u.path).toLowerCase();
  const baseRegex = new RegExp(`["'\`/]${base.replace(/\./g, "\\.")}["'\`?]`, "i");
  const count = (corpus.match(new RegExp(base.replace(/\./g, "\\."), "gi")) || []).length;
  if (baseRegex.test(corpus)) {
    maybeReferenced.push({ ...u, count });
  } else {
    strictlyUnused.push({ ...u, count });
  }
}

console.log("=== SUMMARY ===");
console.log("Total media files in public/:", mediaFiles.length);
console.log("Definitely used:", used.length);
console.log("Unused candidates:", unused.length);
const unusedBytes = unused.reduce((a, b) => a + b.bytes, 0);
console.log("Unused candidates total MB:", (unusedBytes / 1024 / 1024).toFixed(2));

console.log("\n=== DYNAMIC PATH PATTERNS ===");
console.log(dynamicHits.length ? dynamicHits.join("\n") : "(none)");

console.log("\n=== MAYBE REFERENCED (basename hit in code — CHECK MANUALLY) ===");
for (const u of maybeReferenced.sort((a, b) => b.bytes - a.bytes)) {
  console.log(`${(u.bytes / 1024).toFixed(1).padStart(8)} KB  [hits:${u.count}]  public/${u.path}`);
}

console.log("\n=== STRICTLY UNUSED (zero full-path or exact-basename hit) ===");
for (const u of strictlyUnused.sort((a, b) => b.bytes - a.bytes)) {
  console.log(`${(u.bytes / 1024).toFixed(1).padStart(8)} KB  public/${u.path}`);
}
