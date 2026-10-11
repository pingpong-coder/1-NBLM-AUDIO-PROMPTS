#!/usr/bin/env node
/**
 * tools/build-single-file.js
 * ------------------------------------------------------------------
 * Zero-dependency bundler that inlines every JS module, the CSS and
 * the timeline data into ONE standalone HTML file — satisfying the
 * "Export to ... one single html file" requirement without needing a
 * bundler toolchain, network access, or a build step more complex
 * than `node tools/build-single-file.js`.
 *
 * It performs a tiny, purpose-built module resolution (our source only
 * uses simple named `import { a, b } from './x.js'` statements, no
 * default/dynamic imports), topologically inlining dependencies before
 * dependents, stripping `import`/`export` keywords, and finally
 * wrapping everything in one classic (non-module) <script> tag.
 *
 * Usage:
 *   node tools/build-single-file.js
 * Output:
 *   dist/medical-motion-graphics.single.html
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ENTRY = path.join(ROOT, 'js', 'main.js');
const INDEX_HTML = path.join(ROOT, 'index.html');
const CSS_FILE = path.join(ROOT, 'css', 'styles.css');
const GSAP_FILE = path.join(ROOT, 'vendor', 'gsap.min.js');
const MOTIONPATH_FILE = path.join(ROOT, 'vendor', 'MotionPathPlugin.min.js');
const OUT_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(OUT_DIR, 'medical-motion-graphics.single.html');

const IMPORT_RE = /import\s*\{([\s\S]*?)\}\s*from\s*['"]([^'"]+)['"];?/g;

function inlineModule(filePath, visited, output) {
  const resolved = path.resolve(filePath);
  if (visited.has(resolved)) return;
  visited.add(resolved);

  let src = fs.readFileSync(resolved, 'utf8');
  const dir = path.dirname(resolved);

  // Recurse into dependencies first (topological order) BEFORE stripping,
  // because we need the original relative paths to resolve them.
  let match;
  const imports = [];
  IMPORT_RE.lastIndex = 0;
  while ((match = IMPORT_RE.exec(src)) !== null) {
    imports.push(match[2]);
  }
  imports.forEach((rel) => {
    const depPath = path.join(dir, rel);
    inlineModule(depPath, visited, output);
  });

  // Strip import statements entirely (dependencies are already inlined above).
  src = src.replace(IMPORT_RE, '');
  // Strip `export ` keyword so declarations become plain top-level bindings
  // sharing one scope once concatenated.
  src = src.replace(/\bexport\s+(class|function|const|let)\b/g, '$1');

  output.push(`\n/* ---- inlined: ${path.relative(ROOT, resolved)} ---- */\n${src}`);
}

function build() {
  const visited = new Set();
  const output = [];
  inlineModule(ENTRY, visited, output);
  const bundledJs = output.join('\n');

  const css = fs.readFileSync(CSS_FILE, 'utf8');
  const gsapSrc = fs.readFileSync(GSAP_FILE, 'utf8');
  const motionPathSrc = fs.readFileSync(MOTIONPATH_FILE, 'utf8');
  let html = fs.readFileSync(INDEX_HTML, 'utf8');

  html = html.replace(
    /<link rel="stylesheet" href="css\/styles\.css" \/>/,
    `<style>\n${css}\n</style>`,
  );
  html = html.replace(
    /<script src="vendor\/gsap\.min\.js"><\/script>\s*<script src="vendor\/MotionPathPlugin\.min\.js"><\/script>/,
    `<script>\n${gsapSrc}\n</script>\n<script>\n${motionPathSrc}\n</script>`,
  );
  html = html.replace(
    /<script type="module" src="js\/main\.js"><\/script>/,
    `<script>\n(function () {\n${bundledJs}\n})();\n</script>`,
  );

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html, 'utf8');
  // eslint-disable-next-line no-console
  console.log(`Single-file export written to ${path.relative(ROOT, OUT_FILE)} (${(html.length / 1024).toFixed(1)} KB)`);
}

build();
