// Versionsstempel: index.html muss zu den aktuellen Dateien passen, sonst sieht Safari alte Versionen.
import { readFileSync } from 'node:fs';
import { stampedIndex } from '../tools/version.mjs';
const f = new URL('../index.html', import.meta.url);
const html = readFileSync(f, 'utf8');
const ok = stampedIndex(html) === html;
const map = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
let n = 0, bad = [];
if (map) { const imp = JSON.parse(map[1]).imports; n = Object.keys(imp).length; for (const [k, v] of Object.entries(imp)) if (!v.startsWith(k + '?v=')) bad.push(k); }
const order = html.indexOf('type="importmap"') < html.indexOf('type="module"');
if (ok && map && !bad.length && order && n > 10) console.log(`✓ Versionsstempel: ${n} Programmdateien aktuell`);
else { console.log(`✗ Versionsstempel veraltet oder kaputt${bad.length ? ' (' + bad.join(', ') + ')' : ''}${order ? '' : ' (Import-Map muss vor dem Modul stehen)'} – bitte  node tools/version.mjs  ausführen`); process.exit(1); }
