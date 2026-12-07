// Unabhängiges Nachrechnen für das Paket „Der Zahlengrat“ (Zahlen bis 1 000 000).
// Gelesen wird nur, was das Kind sieht (Frage, Tabelle, Zahlenstrahl-Grafik, Kärtchen), dann wird neu gerechnet.
import { strip } from '../lib/quantity.mjs';

const txt = h => strip(String(h ?? '').replace(/<wbr>/g, '')).replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const N = s => Number(String(s).replace(/[\s  ]/g, '').replace(/−/g, '-'));
const NUMS = /\d+(?:[   ]\d{3})*/g;
const numsIn = s => (txt(s).match(NUMS) || []).map(N);
const PV = { E: 1, Z: 10, H: 100, T: 1000, ZT: 10000, HT: 100000 };
const STELLE = { Einer: 1, Zehner: 10, Hunderter: 100, Tausender: 1000, Zehntausender: 10000, Hunderttausender: 100000 };
const round = (n, u) => Math.floor((n + u / 2) / u) * u;
const fieldsOf = t => (t.kind === 'steps' ? t.stages.flatMap(s => s.parts) : t.parts || []).filter(p => p && typeof p === 'object');

// Zahlwort → Zahl (eigene Umsetzung, unabhängig vom Generator)
const EIN = { null: 0, eins: 1, ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, 'fünf': 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, 'zwölf': 12, dreizehn: 13, vierzehn: 14, 'fünfzehn': 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 };
const ZEHN = { zwanzig: 20, 'dreißig': 30, vierzig: 40, 'fünfzig': 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
export function wordNum(w) {
  w = w.replace(/<wbr>/g, '').trim();
  if (w === 'eine Million') return 1000000;
  let total = 0, cur = 0, s = w;
  const take = () => {
    for (const [k, v] of Object.entries(ZEHN)) if (s.startsWith(k)) { s = s.slice(k.length); return v; }
    for (const [k, v] of Object.entries(EIN).sort((a, b) => b[0].length - a[0].length)) if (s.startsWith(k)) { s = s.slice(k.length); return v; }
    throw new Error('Zahlwort: ' + w);
  };
  while (s.length) {
    if (s.startsWith('tausend')) { total += (cur || 1) * 1000; cur = 0; s = s.slice(7); continue; }
    if (s.startsWith('hundert')) { cur = (cur || 1) * 100; s = s.slice(7); continue; }
    const v = take();
    if (s.startsWith('und')) { s = s.slice(3); cur += v + take(); } else cur += v;
  }
  return total + cur;
}
// Römische Zahl lesen (Abzieh-Regel) und schreiben
const RV = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
export function fromRoman(s) { let n = 0; const a = s.toUpperCase().split('').map(c => RV[c]); if (a.some(x => !x)) throw new Error('kein römisches Zeichen: ' + s); a.forEach((v, i) => (n += v < (a[i + 1] || 0) ? -v : v)); return n; }
export function toRoman(n) {
  const T = ['', 'M', 'MM', 'MMM'], H = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'], Zz = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'], E = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  return T[Math.floor(n / 1000)] + H[Math.floor(n / 100) % 10] + Zz[Math.floor(n / 10) % 10] + E[n % 10];
}
// Summe aus „3 HT + 400 + 12 E“
const termSum = s => txt(s).replace(/=$/, '').split('+').map(x => x.trim()).reduce((a, x) => { const m = x.match(/^([\d   ]+?)\s*(HT|ZT|T|H|Z|E)?$/); if (!m) throw new Error('Term: ' + x); return a + N(m[1]) * (m[2] ? PV[m[2]] : 1); }, 0);
// „340 000 + 25 000 − 1 000“
const calc = s => { const parts = txt(s).replace(/=$/, '').trim().split(/ ([+−]) /); let v = N(parts[0]); for (let i = 1; i < parts.length; i += 2) v += (parts[i] === '+' ? 1 : -1) * N(parts[i + 1]); return v; };
// Zahlenstrahl aus der SVG-Grafik lesen: Beschriftungen mit x-Position, Zeiger-Position
function readLineSVG(svg) {
  const labs = [...svg.matchAll(/<text class="lab" x="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map(m => ({ x: +m[1], v: N(m[2]) }));
  const cur = svg.match(/<path class="cur" d="M([\d.]+) 66/);
  const [a, b] = labs; const per = (b.v - a.v) / (b.x - a.x);
  return { at: x => a.v + (x - a.x) * per, x: cur && +cur[1], labs };
}
function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => { for (const p of perms([...a.slice(0, i), ...a.slice(i + 1)])) out.push([x, ...p]); }); return out; }

export function verify(t, T, where) {
  const g = t.g, fs = fieldsOf(t), first = (t.parts || []).find(p => typeof p === 'string');
  const eqNum = (got, want, msg) => T.ok(Math.abs(got - want) < 1e-9, `${where}: ${msg} (erwartet ${want}, Lösung ${got})`);
  const inRange = (...xs) => xs.forEach(x => T.ok(Number.isInteger(x) && x >= 0 && x <= 1000000, `${where}: Zahl außerhalb von 0 bis 1 000 000: ${x}`));
  if (g === 'zst') {
    const th = [...t.fig.matchAll(/<th>(\w+)<\/th>/g)].map(m => m[1]), td = [...t.fig.matchAll(/<td>(\d*)<\/td>/g)].map(m => m[1]);
    T.eq(th.join(), 'HT,ZT,T,H,Z,E', `${where}: Stellentafel-Kopf`);
    const lead = td.findIndex(x => x !== '');
    const want = td.reduce((a, x, i) => a + (x === '' ? 0 : Number(x)) * PV[th[i]], 0);
    eqNum(fs[0].ans, want, 'Stellentafel falsch gelesen');
    T.ok(td.slice(lead).filter(x => x === '').length === 0 || /leere|Leere/.test(t.hint + t.steps.join(' ')), `${where}: leere Spalte ohne Hinweis`);
  } else if (g === 'zwert') {
    const nums = numsIn(t.prompt), [d, n] = t.kind === 'choice' ? nums : [nums[1], nums[0]];
    const s = String(n), i = s.indexOf(String(d)); T.ok(i >= 0 && s.lastIndexOf(String(d)) === i, `${where}: Ziffer ${d} nicht genau einmal in ${n}`);
    const val = d * 10 ** (s.length - 1 - i);
    if (t.kind === 'choice') { eqNum(N(t.opts[t.ans]), val, 'Stellenwert falsch'); T.ok(t.opts.filter(o => N(o) === val).length === 1, `${where}: Stellenwert mehrfach unter den Optionen`); }
    else { const d2 = nums[2]; eqNum(fs[0].ans, (d2 - d) * 10 ** (s.length - 1 - i), 'Unterschied beim Ziffern-Tausch falsch'); }
  } else if (g === 'zzerl') {
    if (fs.length > 1) { const n = N(txt(first).replace(/=$/, '')); eqNum(fs.reduce((a, p) => a + p.ans * PV[p.suf], 0), n, 'Zerlegung ergibt nicht die Zahl'); T.ok(fs.every(p => Number.isInteger(p.ans) && p.ans >= 0 && p.ans <= 9), `${where}: Stelle mit mehr als einer Ziffer`); }
    else eqNum(fs[0].ans, termSum(first), 'Zusammensetzen falsch');
  } else if (g === 'zwort') {
    eqNum(fs[0].ans, wordNum(txt(t.text)), `Zahlwort „${txt(t.text)}“ falsch`);
  } else if (g === 'zwortw') {
    const n = numsIn(t.prompt)[0], v = t.opts.map(o => wordNum(txt(o)));
    T.ok(v[t.ans] === n && v.filter(x => x === n).length === 1, `${where}: Zahlwort-Auswahl nicht eindeutig (${n}: ${v.join(', ')})`);
  } else if (g === 'znach') {
    const n = numsIn(first)[0], [lo, hi] = [fs[0].ans, fs[1].ans];
    if (/Vorgänger/.test(t.prompt)) T.ok(lo === n - 1 && hi === n + 1, `${where}: Vorgänger/Nachfolger falsch`);
    else {
      const u = { Nachbarzehner: 10, Nachbarhunderter: 100, Nachbartausender: 1000, Nachbarzehntausender: 10000, Nachbarhunderttausender: 100000 }[txt(t.prompt).match(/Nachbar\w+/)[0]];
      T.ok(n % u !== 0 && lo === Math.floor(n / u) * u && hi === lo + u, `${where}: Nachbarzahlen zu ${n} falsch (${lo}, ${hi})`);
    }
  } else if (g === 'zline') {
    const v = numsIn(t.text)[0];
    const idx = Object.keys(t.labels).map(Number).sort((a, b) => a - b);
    const per = (N(t.labels[idx[1]]) - N(t.labels[idx[0]])) / (idx[1] - idx[0]);
    eqNum(N(t.labels[idx[0]]) + t.ans * per, v, 'Zielstrich passt nicht zur Zahl');
    T.ok(idx[0] === 0 && idx[idx.length - 1] === t.ticks, `${where}: Zahlenstrahl nicht an beiden Enden beschriftet`);
  } else if (g === 'zlesen') {
    const L = readLineSVG(t.fig); T.ok(L.x != null && L.labs.length >= 2, `${where}: Pfeil oder Beschriftung fehlt`);
    eqNum(fs[0].ans, Math.round(L.at(L.x)), 'abgelesene Zahl falsch');
  } else if (g === 'zrund') {
    const n = numsIn(first)[0], u = STELLE[txt(t.prompt).match(/auf (\w+)/)[1]];
    eqNum(fs[0].ans, round(n, u), `Runden von ${n} auf ${u}`);
  } else if (g === 'zrundm') {
    const p = txt(t.prompt), m = p.match(/auf (\w+) gerundet ([\d \u202f\u00a0]+)\?/), u = STELLE[m[1]], target = N(m[2]);
    const want = t.tokens.map((x, i) => (round(N(x), u) === target ? i : -1)).filter(i => i >= 0);
    T.eq(t.ans.slice().sort((a, b) => a - b).join(), want.join(), `${where}: falsche Auswahl beim Runden auf ${target}`);
    T.ok(want.length >= 2 && want.length < t.tokens.length, `${where}: zu wenige oder nur passende Zahlen`);
  } else if (g === 'zrundb') {
    const p = txt(t.prompt), u = STELLE[p.match(/auf (\w+) gerundet/)[1]], target = N(p.match(/gerundet ([\d  ]+?) ergibt/)[1]), a = fs[0].ans;
    T.ok(round(a, u) === target, `${where}: ${a} rundet nicht zu ${target}`);
    T.ok(/größte/.test(p) ? round(a + 1, u) !== target : round(a - 1, u) !== target, `${where}: ${a} ist nicht die ${/größte/.test(p) ? 'größte' : 'kleinste'} Zahl`);
  } else if (g === 'zcmp') {
    const [A, B] = txt(t.fig.replace(/<[^>]+>/g, ' ')).split(' ▢ ');
    const a = /[A-Z+]/.test(A) ? termSum(A) : N(A), b = N(B);
    T.eq(txt(t.opts[t.ans]), a < b ? '<' : a > b ? '>' : '=', `${where}: Vergleich ${A} ▢ ${B}`);
  } else if (g === 'zord') {
    const v = t.items.map(N); T.ok(new Set(v).size === v.length, `${where}: gleiche Zahlen beim Ordnen`);
    const s = t.ord.map(i => v[i]); T.ok(s.every((x, i) => !i || (t.asc ? x > s[i - 1] : x < s[i - 1])), `${where}: Reihenfolge falsch`);
    T.eq(t.asc, /kleinsten/.test(t.prompt), `${where}: Richtung passt nicht zur Frage`);
  } else if (g === 'zziff') {
    const ds = [...t.fig.matchAll(/class="zk">(\d)</g)].map(m => +m[1]); T.ok(ds.length === 6 && new Set(ds).size === 6, `${where}: Ziffernkarten`);
    const all = perms(ds).filter(p => p[0] !== 0).map(p => Number(p.join(''))); const p = txt(t.prompt);
    let want;
    if (/nächsten an/.test(p)) { const z = N(p.match(/nächsten an ([\d  ]+?) liegt/)[1]); const d = all.map(x => Math.abs(x - z)); const m = Math.min(...d); T.ok(d.filter(x => x === m).length === 1, `${where}: zwei Zahlen gleich nah`); want = all[d.indexOf(m)]; }
    else { const ok = all.filter(x => (/gerade/.test(p) && !/ungerade/.test(p) ? x % 2 === 0 : /ungerade/.test(p) ? x % 2 === 1 : true)); want = /größte/.test(p) ? Math.max(...ok) : Math.min(...ok); }
    eqNum(fs[0].ans, want, 'Ziffernkarten-Zahl falsch');
  } else if (g === 'zkopf') {
    eqNum(fs[0].ans, calc(first), `Rechnung ${txt(first)}`);
  } else if (g === 'zerg') {
    const strs = t.parts.filter(p => typeof p === 'string');
    eqNum(N(txt(strs[0]).replace(/\+$/, '')) + fs[0].ans, N(txt(strs[1]).replace(/^=/, '')), 'Ergänzen falsch');
  } else if (g === 'zpaul') {
    const wrong = t.tokens.map((x, i) => { const [l, r] = txt(x).split(' = '); return calc(l) !== N(r) ? i : -1; }).filter(i => i >= 0);
    T.eq(wrong.join(), t.ans.slice().sort((a, b) => a - b).join(), `${where}: Pauls Fehler stimmen nicht mit der Lösung überein`);
    T.ok(wrong.length === (/Zwei Rechnungen/.test(t.prompt) ? 2 : 1), `${where}: Anzahl der Fehler passt nicht zur Frage`);
  } else if (g === 'zsach') {
    const n = numsIn(t.text), a = t.stages.map(s => s.parts[0].ans);
    const want = { stadion: ([P, H, G]) => [H + G, P - H - G], teich: ([A, B, C]) => [A + B, A + B - C], stadt: ([E, Z, Nn]) => [E - Z, E - Z + Nn] }[t.tpl](n);
    T.eq(a.join(), want.join(), `${where}: Sachaufgabe ${t.tpl} falsch gerechnet`);
  } else if (g === 'rom') {
    const r = txt(first).replace(/=$/, '').trim(); T.eq(r, toRoman(fromRoman(r)), `${where}: ${r} ist keine regelgerechte Römische Zahl`);
    eqNum(fs[0].ans, fromRoman(r), `Römische Zahl ${r}`);
  } else if (g === 'romw') {
    const n = numsIn(first)[0]; T.eq(fs[0].acc[0], toRoman(n), `${where}: ${n} römisch`);
  } else if (g === 'bin') {
    const b = txt(first).match(/^([01]+) /)[1]; eqNum(fs[0].ans, parseInt(b, 2), `Zweiersystem ${b}`);
  } else if (g === 'binw') {
    const n = numsIn(first)[0], b = fs[0].acc[0]; T.ok(/^1[01]*$/.test(b) && parseInt(b, 2) === n, `${where}: ${n} im Zweiersystem ist nicht ${b}`);
  } else T.ok(false, `${where}: kein Prüfer für Aufgabentyp ${g}`);
  for (const p of fs) if (Number.isFinite(p.ans)) inRange(p.ans);
}
