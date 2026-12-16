// Versionsstempel: Jede Programmdatei bekommt in index.html einen Fingerabdruck (?v=…).
// Ändert sich eine Datei, ändert sich ihre Adresse, und jeder Browser (auch Safari) lädt sie neu.
// Aufruf nach jeder Änderung an js/ oder css/:  node tools/version.mjs
// Der Test tests/version.test.mjs schlägt fehl, wenn der Stempel nicht aktuell ist.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function walk(dir, ext) {
  return readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : []; });
}
const stamp = p => createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 10);
const rel = p => relative(ROOT, p).split('\\').join('/');

export function stampedIndex(html) {
  const js = walk(join(ROOT, 'js'), '.js').map(p => [rel(p), stamp(p)]).sort();
  const css = walk(join(ROOT, 'css'), '.css').map(p => [rel(p), stamp(p)]);
  const map = JSON.stringify({ imports: Object.fromEntries(js.map(([f, h]) => [`./${f}`, `./${f}?v=${h}`])) }, null, 1);
  const block = `<!-- version:start (automatisch, node tools/version.mjs) -->\n<script type="importmap">\n${map}\n</script>\n<!-- version:end -->`;
  let out = html.includes('<!-- version:start')
    ? html.replace(/<!-- version:start[\s\S]*?<!-- version:end -->/, block)
    : html.replace('</head>', `${block}\n</head>`);
  for (const [f, h] of css) out = out.replace(new RegExp(`href="${f.replace(/[.]/g, '\\.')}(\\?v=[0-9a-f]+)?"`), `href="${f}?v=${h}"`);
  const app = js.find(([f]) => f === 'js/app.js');
  out = out.replace(/src="js\/app\.js(\?v=[0-9a-f]+)?"/, `src="js/app.js?v=${app[1]}"`);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = join(ROOT, 'index.html');
  const before = readFileSync(f, 'utf8'), after = stampedIndex(before);
  if (after !== before) { writeFileSync(f, after); console.log('index.html: Versionsstempel aktualisiert.'); }
  else console.log('index.html: Versionsstempel ist aktuell.');
}
