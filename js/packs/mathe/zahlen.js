// Inhaltspaket „Der Zahlengrat“ (Mathe 4. Klasse, nach Flex und Flo 4 „Addieren und Subtrahieren“):
// Zahlen bis 1 000 000 mit Stellentafel, Zahlwörtern, Zahlenstrahl, Runden, Vergleichen, Kopfrechnen
// und Sachaufgaben, dazu als Knobel-Höhle Römische Zahlen und das Zweiersystem.
import { setSeed, newSeed, rnd, R, pick, shuf } from '../../core/rng.js';
import { fmtDE, fieldText } from '../../core/check.js';
import { lineSVG } from '../../core/tasks.js';

const NB = ' ';
const f = n => fmtDE(n).replace(/ /g, NB);
const F = (ans, suf = '', o) => Object.assign({ ans, suf, w: Math.max(2, fmtDE(ans).length) }, o || {});
const isF = p => p && typeof p === 'object';
const LT = '&lt;', GT = '&gt;', MINUS = '−';

// Stellen von rechts: Index = Zehnerpotenz
const ST = [
  { k: 'E', n: 'Einer' }, { k: 'Z', n: 'Zehner' }, { k: 'H', n: 'Hunderter' },
  { k: 'T', n: 'Tausender' }, { k: 'ZT', n: 'Zehntausender' }, { k: 'HT', n: 'Hunderttausender' },
];
const HEAD = ['HT', 'ZT', 'T', 'H', 'Z', 'E'];
const UNIT = { 10: 1, 100: 2, 1000: 3, 10000: 4, 100000: 5 };
const nameOf = u => ST[UNIT[u]].n;
const digitsOf = n => String(n).split('').map(Number);
function rndNum(len, zero = 0) { const d = [R(1, 9)]; for (let i = 1; i < len; i++) d.push(rnd() < zero ? 0 : R(1, 9)); return Number(d.join('')); }
const roundTo = (n, u) => Math.floor((n + u / 2) / u) * u;

/* ---------- Zahlwörter ---------- */
const EINER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function u100(n) { if (n < 20) return EINER[n]; const z = Math.floor(n / 10), e = n % 10; return (e ? (e === 1 ? 'ein' : EINER[e]) + 'und' : '') + ZEHNER[z]; }
function u1000(n) { const h = Math.floor(n / 100), r = n % 100; return (h ? (h === 1 ? 'ein' : EINER[h]) + 'hundert' : '') + (r ? u100(r) : ''); }
const vorTausend = t => u1000(t).replace(/eins$/, 'ein');
export function zahlwort(n) {
  if (n === 1000000) return 'eine Million';
  if (!Number.isInteger(n) || n < 1 || n > 999999) throw new Error('zahlwort: ' + n);
  const t = Math.floor(n / 1000), r = n % 1000;
  return (t ? vorTausend(t) + 'tausend' : '') + (r ? u1000(r) : '');
}
// Lange Zahlwörter dürfen nach „tausend“, „hundert“ und „und“ umbrechen
const wbr = w => w.replace(/(tausend|hundert|und)/g, '$1<wbr>');

/* ---------- Stellentafel ---------- */
const sttFig = cells => `<div class="scroll"><table class="tbl stt"><thead><tr>${HEAD.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody><tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr></tbody></table></div>`;
function gZst(t) {
  if (t >= 3) {
    for (;;) {
      const c = HEAD.map(() => R(0, 9)); c[0] = R(1, 6);
      const big = shuf([1, 2, 3, 4, 5]).slice(0, R(1, 2));
      big.forEach(i => (c[i] = R(10, 19)));
      const n = c.reduce((a, x, i) => a + x * 10 ** (5 - i), 0);
      if (n >= 1000000) continue;
      const vals = c.map((x, i) => x * 10 ** (5 - i)).filter(Boolean).map(f);
      return { kind: 'fill', prompt: 'Welche Zahl liegt in der Stellentafel? Achtung: In manchen Spalten liegen mehr als 9.', fig: sttFig(c.map(String)), parts: [F(n)],
        hint: 'Rechne jede Spalte einzeln aus, zum Beispiel 14 T = 14 000. Dann zählst du alles zusammen.',
        steps: [big.sort((a, b) => a - b).map(i => `${c[i]} ${HEAD[i]} = ${f(c[i] * 10 ** (5 - i))}`).join(', ') + '.', `Alles zusammen: ${vals.join(' + ')} = <b>${f(n)}</b>`] };
    }
  }
  let n;
  do n = rndNum(t === 1 ? R(5, 6) : 6, t === 1 ? 0.15 : 0.35); while (t === 2 && !String(n).slice(1).includes('0'));
  const d = String(n).padStart(6, ' ').split('');
  const cells = d.map(x => (x === ' ' || (t === 2 && x === '0') ? '' : x));
  return { kind: 'fill', prompt: 'Welche Zahl steht in der Stellentafel?', fig: sttFig(cells), parts: [F(n)],
    hint: t === 2 ? 'Eine leere Spalte mitten in der Zahl heißt: Dort steht eine 0. Die darf nicht verloren gehen.' : 'Lies Spalte für Spalte von links nach rechts.',
    steps: [d.map((x, i) => (x === ' ' ? null : `${HEAD[i]}: ${x}`)).filter(Boolean).join(' · '), t === 2 ? 'Leere Spalten in der Mitte werden zur 0.' : '', `Die Zahl heißt <b>${f(n)}</b>.`].filter(Boolean) };
}

/* ---------- Wert einer Ziffer ---------- */
function gZwert(t) {
  for (;;) {
    const len = t === 1 ? 5 : 6, n = rndNum(len, 0.15), ds = digitsOf(n);
    const pos = R(0, len - 1), d = ds[pos];
    if (!d || ds.filter(x => x === d).length > 1) continue;
    const k = len - 1 - pos;
    if (t >= 3) {
      const d2 = R(d + 1, 9); if (d2 === d || d >= 9) continue;
      const diff = (d2 - d) * 10 ** k;
      return { kind: 'fill', prompt: `Tausch in <b>${f(n)}</b> die Ziffer <b>${d}</b> gegen eine <b>${d2}</b>. Um wie viel wird die Zahl größer?`, parts: [F(diff)],
        hint: `Erst herausfinden, an welcher Stelle die ${d} steht. Was ist sie dort wert, und was wäre die ${d2} dort wert?`,
        steps: [`Die ${d} steht an der ${ST[k].n}stelle, sie ist ${f(d * 10 ** k)} wert. Eine ${d2} wäre dort ${f(d2 * 10 ** k)} wert.`, `${f(d2 * 10 ** k)} ${MINUS} ${f(d * 10 ** k)} = <b>${f(diff)}</b>`] };
    }
    const ks = shuf([...Array(len).keys()].filter(x => x !== k)).slice(0, 3).concat(k).sort((a, b) => b - a);
    return { kind: 'choice', prompt: `Welchen Wert hat die Ziffer <b>${d}</b> in der Zahl <b>${f(n)}</b>?`, opts: ks.map(x => f(d * 10 ** x)), ans: ks.indexOf(k),
      hint: 'Zähl die Stellen von rechts: Einer, Zehner, Hunderter, Tausender, Zehntausender, Hunderttausender.',
      steps: [`Die ${d} steht an der ${ST[k].n}stelle.`, `Sie ist also <b>${f(d * 10 ** k)}</b> wert.`] };
  }
}

/* ---------- Zerlegen und Zusammensetzen ---------- */
function gZzerl(t) {
  if (t === 1) {
    const len = R(5, 6), n = rndNum(len, 0.2), ds = digitsOf(n);
    const parts = [`${f(n)} =`];
    ds.forEach((d, i) => { if (i) parts.push('+'); parts.push(F(d, ST[len - 1 - i].k)); });
    return { kind: 'fill', prompt: 'Zerlege die Zahl in ihre Stellen.', parts,
      hint: 'Jede Ziffer gehört in ihre Spalte. Steht irgendwo eine 0, trägst du 0 ein.',
      steps: [ds.map((d, i) => `${d} ${ST[len - 1 - i].k}`).join(' + '), '= ' + ds.map((d, i) => f(d * 10 ** (len - 1 - i))).join(' + ')] };
  }
  if (t === 2) {
    const n = rndNum(6, 0.3), ds = digitsOf(n);
    const sorted = ds.map((d, i) => (d ? `${d} ${HEAD[i]}` : null)).filter(Boolean);
    return { kind: 'fill', prompt: 'Welche Zahl ist das?', parts: [`${shuf(sorted).join(' + ')} =`, F(n)],
      hint: 'Ordne erst nach Stellen: HT, ZT, T, H, Z, E. Fehlt eine Stelle, steht dort eine 0.',
      steps: [`Nach Stellen geordnet: ${sorted.join(' + ')}`, `Fehlende Stellen sind 0: <b>${f(n)}</b>`] };
  }
  if (R(0, 1)) {
    let n; do n = rndNum(6, 0.45); while (digitsOf(n).filter(Boolean).length < 3);
    const vals = digitsOf(n).map((d, i) => d * 10 ** (5 - i)).filter(Boolean);
    return { kind: 'fill', prompt: 'Welche Zahl ist das?', parts: [`${shuf(vals).map(f).join(' + ')} =`, F(n)],
      hint: 'Ordne die Summanden von groß nach klein. Jede Stelle, die fehlt, wird zur 0.',
      steps: [`Geordnet: ${vals.map(f).join(' + ')}`, `= <b>${f(n)}</b>`] };
  }
  const a = R(11, 99), b = R(10, 19), c = R(11, 99), n = a * 1000 + b * 100 + c;
  const terms = [`${a} T`, `${b} H`, `${c} E`];
  return { kind: 'fill', prompt: 'Knobel: Welche Zahl ist das? Hier sind Stellen gebündelt.', parts: [`${shuf(terms).join(' + ')} =`, F(n)],
    hint: 'Schreib jeden Teil als Zahl: 10 H sind 1 T, 13 H sind also 1 300.',
    steps: [`${a} T = ${f(a * 1000)}, ${b} H = ${f(b * 100)}, ${c} E = ${c}`, `${f(a * 1000)} + ${f(b * 100)} + ${c} = <b>${f(n)}</b>`] };
}

/* ---------- Zahlwörter ---------- */
function gZwort(t) {
  let n;
  if (t === 1) n = rndNum(R(4, 5), 0.15);
  else if (t === 2) do n = rndNum(6, 0.35); while (!String(n).slice(1).includes('0'));
  else n = rnd() < 0.1 ? 1000000 : rndNum(6, 0.55);
  const w = zahlwort(n);
  const th = Math.floor(n / 1000), r = n % 1000;
  return { kind: 'fill', prompt: 'Schreib die Zahl mit Ziffern.', text: `<b class="zw">${wbr(w)}</b>`, parts: [F(n)],
    hint: 'Teil das Wort beim „tausend“. Was davor steht, sind die Tausender. Dann kommt der Rest. Fehlende Stellen werden zur 0.',
    steps: n === 1000000 ? ['Eine Million sind tausend Tausender: eine 1 mit sechs Nullen.', `<b>${f(n)}</b>`]
      : [`Vor „tausend“: ${vorTausend(th)} = ${th}, also ${f(th * 1000)}.`, `Nach „tausend“: ${r ? `${u1000(r)} = ${r}` : 'nichts mehr, also drei Nullen'}.`, `Zusammen: <b>${f(n)}</b>`] };
}
function gZwortw(t) {
  for (;;) {
    const n = t === 1 ? rndNum(5, 0.1) : rndNum(6, t === 2 ? 0.2 : 0.35), ds = digitsOf(n), L = ds.length;
    const sw = (i, j) => { const d = ds.slice(); [d[i], d[j]] = [d[j], d[i]]; return Number(d.join('')); };
    const zero = () => { const i = R(1, L - 1); if (!ds[i]) return n; const d = ds.slice(); d[i] = 0; return Number(d.join('')); };
    const cand = [...new Set([sw(L - 1, L - 2), sw(L - 4, L - 5), sw(L - 2, L - 3), zero(), zero()])]
      .filter(x => x !== n && String(x).length === L && x >= 1000);
    if (cand.length < 2) continue;
    const opts = shuf([n, ...shuf(cand).slice(0, 2)]);
    return { kind: 'choice', prompt: `Welches Zahlwort gehört zu <b>${f(n)}</b>?`, opts: opts.map(x => wbr(zahlwort(x))), ans: opts.indexOf(n),
      hint: 'Achtung, Falle: Bei Zahlwörtern kommt der Einer vor dem Zehner. 54 heißt „vierundfünfzig“. Lies jedes Wort Stück für Stück.',
      steps: [`Erst die Tausender (${f(Math.floor(n / 1000))}), dann der Rest (${n % 1000}).`, `Richtig ist: <b>${wbr(zahlwort(n))}</b>`] };
  }
}

/* ---------- Nachbarzahlen ---------- */
const NACH = { 10: 'Nachbarzehner', 100: 'Nachbarhunderter', 1000: 'Nachbartausender', 10000: 'Nachbarzehntausender', 100000: 'Nachbarhunderttausender' };
function gZnach(t) {
  if (t === 1) {
    const n = pick([rndNum(R(5, 6), 0.2), R(2, 99) * 1000, R(10, 99) * 10000, R(1, 9) * 100000]);
    return { kind: 'fill', prompt: 'Schreib den Vorgänger und den Nachfolger auf.', parts: [F(n - 1), `${LT} ${f(n)} ${LT}`, F(n + 1)],
      hint: 'Der Vorgänger ist 1 weniger, der Nachfolger 1 mehr. Bei Nullen am Ende aufpassen!',
      steps: [`Vorgänger: ${f(n)} ${MINUS} 1 = <b>${f(n - 1)}</b>`, `Nachfolger: ${f(n)} + 1 = <b>${f(n + 1)}</b>`] };
  }
  const u = pick(t === 2 ? [10, 100, 1000] : [1000, 10000, 100000]);
  let n; do n = rndNum(u === 100000 ? 6 : R(5, 6), 0.2); while (n % u === 0);
  const lo = Math.floor(n / u) * u, hi = lo + u;
  return { kind: 'fill', prompt: `Schreib die <b>${NACH[u]}</b> auf.`, parts: [F(lo), `${LT} ${f(n)} ${LT}`, F(hi)],
    hint: `${NACH[u]} sind die vollen ${nameOf(u)} direkt davor und direkt danach. Alles rechts von der ${nameOf(u)}stelle wird zur 0.`,
    steps: [`Volle ${nameOf(u)}: Hinter der ${nameOf(u)}stelle stehen nur Nullen.`, `<b>${f(lo)}</b> ${LT} ${f(n)} ${LT} <b>${f(hi)}</b>`] };
}

/* ---------- Zahlenstrahl ---------- */
const LINE = { 1: { ticks: 10, major: 10, mid: 5, us: [1000, 10000] }, 2: { ticks: 20, major: 10, mid: 5, us: [100, 500, 1000, 5000] }, 3: { ticks: 50, major: 10, mid: 5, us: [200, 2000, 20000] } };
function numberLine(t) {
  const c = LINE[t], u = pick(c.us), span = u * c.ticks, block = u * c.major;
  const A = R(0, Math.min(Math.floor((1000000 - span) / block), 40)) * block;
  const labels = {}; for (let i = 0; i <= c.ticks; i += c.major) labels[i] = f(A + i * u);
  let ans; do ans = R(1, c.ticks - 1); while (ans % c.major === 0);
  const base = A + Math.floor(ans / c.major) * block, k = ans % c.major;
  return { ln: { ticks: c.ticks, major: c.major, mid: c.mid, labels }, A, u, ans, v: A + ans * u, base, k, c };
}
const lineSteps = L => [`Von ${L.ln.labels[0]} bis ${L.ln.labels[L.c.major]} sind es ${f(L.c.major * L.u)} in ${L.c.major} Schritten. Ein kleiner Strich ist also <b>${f(L.u)}</b>.`,
  `${f(L.base)} + ${L.k} · ${f(L.u)} = <b>${f(L.v)}</b>`];
const LINE_HINT = 'Erst den Schritt bestimmen: Abstand zwischen zwei beschrifteten Strichen geteilt durch die Anzahl der kleinen Schritte dazwischen.';
function gZline(t) {
  const L = numberLine(t);
  return Object.assign({ kind: 'line', prompt: 'Tippe auf dem Zahlenstrahl die richtige Stelle an.', text: `Markiere <b>${f(L.v)}</b>.`, ans: L.ans, unit: '', ansLabel: f(L.v), hint: LINE_HINT, steps: lineSteps(L) }, L.ln);
}
function gZlesen(t) {
  const L = numberLine(t);
  return { kind: 'fill', prompt: 'Welche Zahl zeigt der Pfeil?', fig: `<div class="lineW static">${lineSVG(L.ln, L.ans)}</div>`, parts: [F(L.v)], hint: LINE_HINT, steps: lineSteps(L) };
}

/* ---------- Runden ---------- */
function gZrund(t) {
  for (;;) {
    const u = pick({ 1: [10, 100], 2: [1000, 10000], 3: [1000, 10000, 100000] }[t]);
    let n = rndNum(t === 1 ? R(4, 5) : 6, 0.15);
    if (t === 3) {
      const ds = digitsOf(n), p = ds.length - 1 - UNIT[u];
      if (p < 0) continue;
      if (R(0, 1)) { ds[p] = 9; ds[p + 1] = R(5, 9); if (p > 0 && R(0, 1)) ds[p - 1] = 9; }
      else { ds[p + 1] = 4; for (let i = p + 2; i < ds.length; i++) ds[i] = 9; }
      if (ds[0] === 0) continue;
      n = Number(ds.join(''));
    }
    if (n % u === 0 || n < u) continue;
    const r = roundTo(n, u), dn = Math.floor(n / (u / 10)) % 10;
    return { kind: 'fill', prompt: `Runde auf <b>${nameOf(u)}</b>.`, parts: [`${f(n)} ≈`, F(r)],
      hint: `Schau auf die Ziffer rechts neben der ${nameOf(u)}stelle: Bei 0 bis 4 abrunden, bei 5 bis 9 aufrunden.`,
      steps: [`Rechts neben der ${nameOf(u)}stelle steht eine <b>${dn}</b>, also ${dn >= 5 ? 'aufrunden' : 'abrunden'}.`, `${f(n)} ≈ <b>${f(r)}</b>`] };
  }
}
function gZrundm(t) {
  const u = { 1: 100, 2: 1000, 3: 10000 }[t], h = u / 2;
  const target = R(10, Math.floor(980000 / u)) * u;
  const inside = [target - h, target + h - 1, target - h + R(1, h - 2), target + R(1, h - 2)];
  const outside = [target - h - 1, target + h, target - u + R(0, h - 2), target + u + R(1, h - 1), target + h + R(1, h - 2)];
  const ins = [...new Set(shuf(inside))].slice(0, 3), outs = [...new Set(shuf(outside))].filter(x => !ins.includes(x)).slice(0, 3);
  const nums = shuf([...ins, ...outs]);
  return { kind: 'mark', prompt: `Welche Zahlen ergeben auf ${nameOf(u)} gerundet <b>${f(target)}</b>? Tippe alle passenden an.`, tokens: nums.map(f), ans: nums.map((x, i) => (ins.includes(x) ? i : -1)).filter(i => i >= 0),
    hint: `Prüf jede Zahl einzeln: Ziffer rechts neben der ${nameOf(u)}stelle ansehen, 0 bis 4 abrunden, 5 bis 9 aufrunden.`,
    steps: [`Zu ${f(target)} werden alle Zahlen von <b>${f(target - h)}</b> bis <b>${f(target + h - 1)}</b> gerundet.`, `Passend: ${ins.slice().sort((a, b) => a - b).map(f).join(', ')}.`] };
}
function gZrundb(t) {
  const u = pick({ 1: [10, 100], 2: [1000], 3: [10000, 100000] }[t]), h = u / 2;
  const target = R(Math.max(1, Math.ceil(1000 / u)), Math.floor(999999 / u) - 1) * u;
  const big = R(0, 1) === 1, ans = big ? target + h - 1 : target - h;
  return { kind: 'fill', prompt: `Welche ist die <b>${big ? 'größte' : 'kleinste'}</b> Zahl, die auf ${nameOf(u)} gerundet <b>${f(target)}</b> ergibt?`, parts: [F(ans)],
    hint: big ? 'Die größte Zahl wird gerade noch abgerundet. Bis zu welcher Ziffer rundet man ab? Danach dürfen nur Neunen kommen.' : 'Die kleinste Zahl wird gerade noch aufgerundet. Ab welcher Ziffer rundet man auf? Danach kommen nur Nullen.',
    steps: [big ? 'Abgerundet wird bis zur Ziffer 4. Dahinter so groß wie möglich: lauter Neunen.' : 'Aufgerundet wird ab der Ziffer 5. Dahinter so klein wie möglich: lauter Nullen.',
      `<b>${f(ans)}</b> ≈ ${f(target)}, aber ${f(big ? ans + 1 : ans - 1)} ≈ ${f(big ? target + u : target - u)}.`] };
}

/* ---------- Vergleichen und Ordnen ---------- */
const SYM = ['<', '=', '>'];
const symOf = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const html = s => s.replace('<', LT).replace('>', GT);
function gZcmp(t) {
  let A, B, a, b, steps;
  if (t === 1) {
    a = rndNum(5, 0.1); const ds = digitsOf(a), i = R(1, 3);
    if (ds[i] === ds[i + 1]) ds[i + 1] = (ds[i + 1] + R(1, 8)) % 10;
    [ds[i], ds[i + 1]] = [ds[i + 1], ds[i]];
    b = Number(ds.join('')); if (b === a) b = a + 10 ** (4 - i);
    A = f(a); B = f(b);
    steps = ['Gleich viele Stellen. Von links vergleichen, bis eine Ziffer anders ist.', `<b>${f(a)} ${html(symOf(a, b))} ${f(b)}</b>`];
  } else if (t === 2) {
    const k = R(0, 2);
    if (k === 0) { a = R(1, 9) * 100000; b = a - 1; }
    else if (k === 1) { b = rndNum(5, 0.1); const s = String(b); const i = R(1, 4); a = Number(s.slice(0, i) + '0' + s.slice(i)); }
    else { a = rndNum(6, 0.15); b = a + pick([-1, 1]) * pick([10, 100, 1000, 10000]); }
    if (R(0, 1)) [a, b] = [b, a];
    A = f(a); B = f(b);
    steps = [String(a).length !== String(b).length ? 'Die Zahl mit mehr Stellen ist größer.' : 'Gleich viele Stellen. Von links vergleichen, bis eine Ziffer anders ist.', `<b>${f(a)} ${html(symOf(a, b))} ${f(b)}</b>`];
  } else {
    let ds, nz;
    do { a = rndNum(6, 0.45); ds = digitsOf(a); nz = ds.map((d, i) => (d && i ? 5 - i : -1)).filter(x => x >= 0); } while (nz.length < 2);
    const terms = ds.map((d, i) => (d ? (R(0, 1) ? `${d} ${HEAD[i]}` : f(d * 10 ** (5 - i))) : null)).filter(Boolean);
    b = pick([a, a, a + 9 * 10 ** pick(nz) * pick([1, -1]), a + 10 ** pick(nz)]);
    if (b <= 0 || b >= 1000000) b = a;
    A = shuf(terms).join(' + '); B = f(b);
    steps = [`Erst die linke Seite ausrechnen: ${A} = ${f(a)}`, `<b>${f(a)} ${html(symOf(a, b))} ${f(b)}</b>`];
  }
  return { kind: 'choice', sym: 1, prompt: 'Setze das richtige Zeichen ein: &lt;, = oder &gt;', fig: `<div class="eq"><span>${A}</span><span class="sep">▢</span><span>${B}</span></div>`, opts: SYM.map(html), ans: SYM.indexOf(symOf(a, b)),
    hint: t === 3 ? 'Rechne die linke Seite erst als Zahl aus. Dann von links Ziffer für Ziffer vergleichen.' : 'Erst die Anzahl der Stellen vergleichen. Sind es gleich viele, dann von links Ziffer für Ziffer.', steps };
}
function gZord(t) {
  for (;;) {
    const n = t === 1 ? 4 : 5; let nums;
    if (t === 1) { const base = R(1, 9) * 10000; nums = Array.from({ length: n }, () => base + R(0, 9999)); }
    else {
      const d = shuf([...Array(10).keys()]).slice(0, t === 2 ? 5 : 6);
      nums = Array.from({ length: n }, () => { let s = shuf(d).join(''); if (t === 3 && R(0, 2) === 0) s = s.slice(1); return Number(s.replace(/^0+/, '')); });
    }
    nums = [...new Set(nums)].filter(x => x >= 1000);
    if (nums.length < n) continue;
    const asc = R(0, 1) === 1;
    const ord = nums.map((x, i) => i).sort((i, j) => (asc ? nums[i] - nums[j] : nums[j] - nums[i]));
    return { kind: 'order', prompt: `Ordne die Zahlen. Fang mit der <b>${asc ? 'kleinsten' : 'größten'}</b> an.`, items: nums.map(f), ord, asc,
      hint: 'Erst nach der Anzahl der Stellen sortieren. Bei gleich vielen Stellen von links Ziffer für Ziffer vergleichen.',
      steps: [ord.map(i => f(nums[i])).join(asc ? ` ${LT} ` : ` ${GT} `)] };
  }
}

/* ---------- Ziffernkarten ---------- */
function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => { for (const p of perms([...a.slice(0, i), ...a.slice(i + 1)])) out.push([x, ...p]); }); return out; }
const ZIFF = {
  max: { d: '<b>größte</b> Zahl', hint: 'Die größte Ziffer gehört ganz nach vorne, dann die zweitgrößte und so weiter.', way: 'Ziffern von groß nach klein legen.' },
  min: { d: '<b>kleinste</b> Zahl', hint: 'Die kleinste Ziffer nach vorne, aber nie die 0. Die 0 kommt dann an die zweite Stelle.', way: 'Ziffern von klein nach groß legen, die 0 nicht nach vorne.' },
  even: { d: '<b>größte gerade</b> Zahl', hint: 'Gerade Zahlen enden auf 0, 2, 4, 6 oder 8. Nimm hinten die kleinste gerade Ziffer, den Rest so groß wie möglich.', way: 'Hinten die kleinste gerade Ziffer, davor alles von groß nach klein.' },
  odd: { d: '<b>kleinste ungerade</b> Zahl', hint: 'Ungerade Zahlen enden auf 1, 3, 5, 7 oder 9. Nimm hinten die größte ungerade Ziffer, den Rest so klein wie möglich (keine 0 vorne).', way: 'Hinten die größte ungerade Ziffer, davor alles von klein nach groß, die 0 nicht vorne.' },
};
function gZziff(t) {
  for (;;) {
    const ds = shuf([...Array(10).keys()]).slice(0, 6);
    if (t === 1 && ds.includes(0) && R(0, 1)) continue;
    const mode = pick({ 1: ['max', 'min'], 2: ['min', 'max', 'even'], 3: ['even', 'odd', 'near'] }[t]);
    const all = perms(ds).filter(p => p[0] !== 0).map(p => Number(p.join('')));
    let ans, desc, hint, way, target;
    if (mode === 'near') {
      target = R(2, 8) * 100000;
      const dist = all.map(x => Math.abs(x - target)), m = Math.min(...dist);
      if (dist.filter(x => x === m).length > 1) continue;
      ans = all[dist.indexOf(m)];
      desc = `Zahl, die am <b>nächsten an ${f(target)}</b> liegt`;
      hint = 'Vorne steht eine Ziffer direkt unter oder über der Zielzahl. Probier beide Seiten aus: knapp darunter (dann groß weiter) und knapp darüber (dann klein weiter).';
      const lo = all.filter(x => x < target), hi = all.filter(x => x > target);
      if (!lo.length || !hi.length) continue;
      const below = Math.max(...lo), above = Math.min(...hi);
      way = `Knapp darunter: ${f(below)} (${f(target - below)} entfernt). Knapp darüber: ${f(above)} (${f(above - target)} entfernt).`;
    } else {
      const ok = all.filter(x => (mode === 'even' ? x % 2 === 0 : mode === 'odd' ? x % 2 === 1 : true));
      if (!ok.length) continue;
      ans = mode === 'max' || mode === 'even' ? Math.max(...ok) : Math.min(...ok);
      ({ d: desc, hint, way } = ZIFF[mode]);
    }
    return { kind: 'fill', prompt: `Lege mit allen sechs Ziffernkarten die ${desc}.`, text: 'Jede Karte genau einmal. Eine Zahl fängt nie mit 0 an.',
      fig: `<div class="zk-row">${ds.map(d => `<span class="zk">${d}</span>`).join('')}</div>`, parts: [F(ans)], hint, steps: [way, `<b>${f(ans)}</b>`] };
  }
}

/* ---------- Kopfrechnen ---------- */
const expr = terms => terms.map((x, i) => (i ? (x < 0 ? ` ${MINUS} ` : ' + ') : '') + f(Math.abs(x))).join('');
function gZkopf(t) {
  for (;;) {
    let terms;
    if (t === 1) terms = pick([() => [R(11, 89) * 1000, pick([1, -1]) * R(2, 9) * 1000], () => [R(2, 9) * 10000 + R(1, 9) * 1000, pick([1, -1]) * R(1, 9) * 1000], () => [R(11, 99) * 100, pick([1, -1]) * R(2, 9) * 100]])();
    else if (t === 2) terms = pick([() => [R(11, 89) * 10000 + R(0, 9) * 1000, pick([1, -1]) * (R(1, 9) * 10000 + R(1, 9) * 1000)], () => [R(1, 99) * 10000 - 1, 1], () => [R(1, 99) * 10000, -1], () => { const a = R(11, 99) * 10000; return [a, 1000000 - a]; }, () => [R(101, 899) * 1000, -R(2, 9) * 1000]])();
    else terms = pick([() => [R(20, 60) * 10000, R(10, 40) * 10000, -R(5, 30) * 10000], () => [1000000, -(R(100, 999) * 1000 + R(1, 9) * 100)], () => [R(100, 500) * 1000 + R(1, 9) * 100, R(100, 400) * 1000 + R(1, 9) * 100]])();
    const r = terms.reduce((a, b) => a + b, 0);
    let run = terms[0]; let ok = true;
    for (const x of terms.slice(1)) { run += x; if (run < 0 || run > 1000000) ok = false; }
    if (!ok || r <= 0 || r > 1000000) continue;
    const allT = terms.every(x => x % 1000 === 0);
    const steps = allT && Math.abs(r) >= 1000
      ? [`Rechne in Tausendern: ${terms.map((x, i) => (i ? (x < 0 ? `${MINUS} ` : '+ ') : '') + `${Math.abs(x) / 1000} T`).join(' ')} = ${r / 1000} T`, `${r / 1000} T = <b>${f(r)}</b>`]
      : terms.slice(1).reduce((acc, x) => { const prev = acc.v; const v = prev + x; acc.s.push(`${f(prev)} ${x < 0 ? MINUS : '+'} ${f(Math.abs(x))} = ${v === r ? `<b>${f(v)}</b>` : f(v)}`); acc.v = v; return acc; }, { v: terms[0], s: [] }).s;
    return { kind: 'fill', prompt: 'Rechne im Kopf.', parts: [`${expr(terms)} =`, F(r)],
      hint: 'Rechne mit den großen Stellen wie mit kleinen Zahlen: 34 000 + 25 000 ist wie 34 + 25, nur in Tausendern. Bei 1 000 000 − … in Schritten ergänzen.', steps };
  }
}
function gZerg(t) {
  const Z = t === 1 ? pick([10000, 100000]) : 1000000;
  const a = t === 1 ? (Z === 10000 ? R(11, 99) * 100 : R(11, 99) * 1000) : t === 2 ? R(101, 999) * 1000 : R(10001, 99999) * 10 + R(0, 9);
  const hops = []; let cur = a;
  for (const m of [10, 100, 1000, 10000, 100000, 1000000]) { if (cur % m && m <= Z) { const nx = Math.ceil(cur / m) * m; hops.push([cur, nx]); cur = nx; } }
  if (cur < Z) hops.push([cur, Z]);
  return { kind: 'fill', prompt: 'Wie viel fehlt? Ergänze.', parts: [`${f(a)} +`, F(Z - a), `= ${f(Z)}`],
    hint: 'In Sprüngen ergänzen: erst bis zum nächsten vollen Hunderter oder Tausender, dann weiter bis zum Ziel.',
    steps: [hops.map(([x, y]) => `${f(x)} → ${f(y)}: ${f(y - x)}`).join('; '), `Zusammen: ${hops.map(([x, y]) => f(y - x)).join(' + ')} = <b>${f(Z - a)}</b>`] };
}

/* ---------- Paul der Patzer-Pinguin: Fehler finden ---------- */
function calcLine(t) {
  for (;;) {
    const add = R(0, 1) === 1;
    const a = t === 1 ? R(11, 99) * 1000 + R(0, 9) * 100 : R(101, 899) * 1000 + R(0, 99) * 10;
    const b = t === 1 ? R(2, 9) * 1000 + R(0, 9) * 100 : R(11, 99) * 1000 + R(0, 9) * 100;
    const c = add ? a + b : a - b;
    if (c <= 0 || c >= 1000000) continue;
    return { a, b, add, c };
  }
}
const lineTxt = (x, c) => `${f(x.a)} ${x.add ? '+' : MINUS} ${f(x.b)} = ${f(c)}`;
function slip(x) {
  for (let k = 0; k < 20; k++) {
    const kind = R(0, 2); let w;
    if (kind === 0) w = x.c + pick([1, -1]) * 10 ** R(2, 4);                       // Übertrag vergessen oder doppelt
    else if (kind === 1) w = x.add ? x.a + x.b * 10 : x.a - Math.floor(x.b / 10);  // Stellen verrutscht
    else { const d = digitsOf(x.c), i = R(0, d.length - 2); if (d[i] === d[i + 1]) continue; [d[i], d[i + 1]] = [d[i + 1], d[i]]; w = Number(d.join('')); } // Zahlendreher
    if (w > 0 && w < 1000000 && w !== x.c && String(w).length >= 4) return w;
  }
  return x.c + 1000;
}
function gZpaul(t) {
  const n = t === 3 ? 5 : 4, nWrong = t === 3 ? 2 : 1;
  for (;;) {
    const calcs = Array.from({ length: n }, () => calcLine(t));
    const wrong = shuf([...Array(n).keys()]).slice(0, nWrong);
    const shown = calcs.map((x, i) => (wrong.includes(i) ? slip(x) : x.c));
    const tokens = calcs.map((x, i) => lineTxt(x, shown[i]));
    if (new Set(tokens).size < n) continue;
    return { kind: 'mark', lines: true, prompt: `<b>Paul der Patzer-Pinguin</b> hat schnell gerechnet. ${nWrong === 1 ? 'Eine Rechnung ist falsch. Tippe sie an.' : 'Zwei Rechnungen sind falsch. Tippe beide an.'}`, tokens, ans: wrong.slice().sort((a, b) => a - b),
      hint: 'Erst überschlagen: Passt die Größe des Ergebnisses? Dann Stelle für Stelle nachrechnen, mit Übertrag.',
      steps: [...wrong.slice().sort((a, b) => a - b).map(i => `Falsch: ${tokens[i]}. Richtig: <b>${f(calcs[i].c)}</b>.`), 'Paul war zu schnell. Ein Kontroll-Blick hätte gereicht.'] };
  }
}

/* ---------- Sachaufgaben Schritt für Schritt ---------- */
const stage = (q, ans, hint, step) => ({ q, parts: [F(ans)], hint, steps: [step] });
const SACH = {
  stadion: t => {
    const P = t === 1 ? R(4, 8) * 10000 : t === 2 ? R(50, 80) * 1000 + R(1, 9) * 100 : R(60, 81) * 1000 + R(100, 999);
    const H = t === 1 ? R(15, 30) * 1000 : t === 2 ? R(25, 38) * 1000 + R(1, 9) * 100 : R(30, 45) * 1000 + R(100, 999);
    const G = t === 1 ? R(2, 9) * 1000 : t === 2 ? R(3, 9) * 1000 + R(1, 9) * 10 : R(5, 12) * 1000 + R(10, 999);
    return { text: `Das Stadion am Waldrand hat ${f(P)} Plätze. Zum Derby kommen ${f(H)} Heim-Fans und ${f(G)} Gäste-Fans.`,
      stages: [stage('Wie viele Zuschauer sind im Stadion?', H + G, 'Heim-Fans und Gäste-Fans zusammenzählen.', `${f(H)} + ${f(G)} = <b>${f(H + G)}</b>`),
        stage('Wie viele Plätze bleiben frei?', P - H - G, 'Von allen Plätzen die Zuschauer abziehen.', `${f(P)} ${MINUS} ${f(H + G)} = <b>${f(P - H - G)}</b>`)] };
  },
  teich: t => {
    const A = t === 1 ? R(20, 60) * 1000 : t === 2 ? R(120, 450) * 1000 + R(1, 9) * 100 : R(300000, 700000);
    const B = t === 1 ? R(5, 30) * 1000 : t === 2 ? R(20, 90) * 1000 + R(1, 9) * 10 : R(50000, 250000);
    const C = t === 1 ? R(5, 20) * 1000 : t === 2 ? R(30, 99) * 1000 : R(100000, 300000);
    return { text: `Die Eule zählt am Teich ${f(A)} Glühwürmchen. In der nächsten Nacht kommen ${f(B)} dazu. Dann zieht Nebel auf, und ${f(C)} fliegen davon.`,
      stages: [stage('Wie viele Glühwürmchen sind es nach der zweiten Nacht?', A + B, 'Die neuen Glühwürmchen dazuzählen.', `${f(A)} + ${f(B)} = <b>${f(A + B)}</b>`),
        stage('Wie viele bleiben nach dem Nebel?', A + B - C, 'Die weggeflogenen abziehen.', `${f(A + B)} ${MINUS} ${f(C)} = <b>${f(A + B - C)}</b>`)] };
  },
  stadt: t => {
    const E = t === 1 ? R(30, 90) * 1000 : t === 2 ? R(150, 800) * 1000 + R(1, 9) * 100 : R(200000, 900000);
    const Z = t === 1 ? R(2, 9) * 1000 : t === 2 ? R(5, 30) * 1000 + R(1, 9) * 10 : R(10000, 80000);
    const N = t === 1 ? R(1, 9) * 1000 : t === 2 ? R(3, 25) * 1000 : R(5000, 90000);
    return { text: `Eine Stadt am Rand des Waldes hat ${f(E)} Einwohner. In einem Jahr ziehen ${f(Z)} Menschen weg und ${f(N)} ziehen neu hin.`,
      stages: [stage('Wie viele Einwohner sind es nach dem Wegzug?', E - Z, 'Die Weggezogenen abziehen.', `${f(E)} ${MINUS} ${f(Z)} = <b>${f(E - Z)}</b>`),
        stage('Wie viele Einwohner hat die Stadt am Ende des Jahres?', E - Z + N, 'Die Neuen dazuzählen.', `${f(E - Z)} + ${f(N)} = <b>${f(E - Z + N)}</b>`)] };
  },
};
function gZsach(t, key) {
  const tpl = SACH[key] ? key : pick(Object.keys(SACH));
  return Object.assign({ kind: 'steps', prompt: 'Sachaufgabe Schritt für Schritt.', tpl }, SACH[tpl](t));
}

/* ---------- Römische Zahlen ---------- */
const RN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
function romanParts(n) { const out = []; for (const [v, s] of RN) while (n >= v) { out.push([s, v]); n -= v; } return out; }
const romRange = t => (t === 1 ? R(1, 39) : t === 2 ? R(40, 399) : pick([R(400, 3999), R(1900, 2100)]));
const ROM_HINT = 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Steht ein kleineres Zeichen vor einem größeren, wird es abgezogen: IV = 4, IX = 9, XL = 40, XC = 90.';
function gRom(t) {
  const n = romRange(t), p = romanParts(n), s = p.map(x => x[0]).join('');
  return { kind: 'fill', prompt: 'Welche Zahl ist das? Lies die Römische Zahl.', parts: [`<b class="rom">${s}</b> =`, F(n)], hint: ROM_HINT,
    steps: p.length > 1 ? [p.map(([a, v]) => `${a} = ${v}`).join(', '), `${p.map(x => x[1]).join(' + ')} = <b>${n}</b>`] : [`${s} = <b>${n}</b>`] };
}
function gRomw(t) {
  const n = romRange(t), p = romanParts(n), s = p.map(x => x[0]).join('');
  return { kind: 'fill', prompt: 'Schreib die Zahl als Römische Zahl.', parts: [`${f(n)} =`, { acc: [s], ci: true, w: s.length }],
    hint: 'Zerleg die Zahl von groß nach klein: Tausender, Hunderter, Zehner, Einer. 4 und 9 (auch 40, 90, 400, 900) schreibt man mit der Abzieh-Regel.',
    steps: [p.map(([a, v]) => `${v} = ${a}`).join(', '), `Zusammen: <b>${s}</b>`] };
}

/* ---------- Zweiersystem ---------- */
const binRange = (t, w) => (t === 1 ? R(2, 15) : t === 2 ? R(16, w ? 63 : 31) : R(32, w ? 255 : 127));
function gBin(t) {
  const n = binRange(t), bits = n.toString(2), L = bits.length;
  const vals = bits.split('').map((b, i) => (b === '1' ? 2 ** (L - 1 - i) : 0)).filter(Boolean);
  return { kind: 'fill', prompt: 'Im Zweiersystem gibt es nur die Ziffern 0 und 1. Welche Zahl ist das?', parts: [`<b class="bin">${bits}</b> im Zweiersystem =`, F(n)],
    hint: 'Von rechts gelesen sind die Stellen 1, 2, 4, 8, 16, 32, 64 wert. Zähl die Stellenwerte zusammen, an denen eine 1 steht.',
    steps: [`Stellenwerte von links: ${bits.split('').map((b, i) => `${2 ** (L - 1 - i)}er: ${b}`).join(', ')}`, `${vals.join(' + ')} = <b>${n}</b>`] };
}
function gBinw(t) {
  const n = binRange(t, true), bits = n.toString(2), L = bits.length;
  let rest = n; const way = [];
  for (let i = L - 1; i >= 0; i--) { const v = 2 ** i; if (rest >= v) { rest -= v; way.push(`${v} passt: 1 (Rest ${rest})`); } else way.push(`${v} passt nicht: 0`); }
  return { kind: 'fill', prompt: 'Schreib die Zahl im Zweiersystem (nur 0 und 1).', parts: [`${n} =`, { acc: [bits], w: L }],
    hint: 'Such den größten Stellenwert (1, 2, 4, 8, 16, 32, 64, 128), der noch in die Zahl passt. Dort steht eine 1. Mit dem Rest weitermachen.',
    steps: [way.join('; '), `Also <b>${bits}</b>`] };
}

/* ---------- Paket ---------- */
const GEN = { zst: gZst, zwert: gZwert, zzerl: gZzerl, zwort: gZwort, zwortw: gZwortw, znach: gZnach, zline: gZline, zlesen: gZlesen, zrund: gZrund, zrundm: gZrundm, zrundb: gZrundb, zcmp: gZcmp, zord: gZord, zziff: gZziff, zkopf: gZkopf, zerg: gZerg, zpaul: gZpaul, zsach: gZsach, rom: gRom, romw: gRomw, bin: gBin, binw: gBinw };
const GN = { zst: 'Stellentafel lesen', zwert: 'Wert einer Ziffer', zzerl: 'Zerlegen und zusammensetzen', zwort: 'Zahlwörter in Ziffern', zwortw: 'Das richtige Zahlwort', znach: 'Nachbarzahlen', zline: 'Zahlenstrahl: markieren', zlesen: 'Zahlenstrahl: ablesen', zrund: 'Runden', zrundm: 'Was rundet wohin?', zrundb: 'Rundungs-Knobelei', zcmp: 'Vergleichen', zord: 'Ordnen', zziff: 'Ziffernkarten', zkopf: 'Kopfrechnen mit großen Zahlen', zerg: 'Ergänzen', zpaul: 'Pauls Patzer finden', zsach: 'Sachaufgaben', rom: 'Römische Zahlen lesen', romw: 'Römische Zahlen schreiben', bin: 'Zweiersystem lesen', binw: 'Zweiersystem schreiben' };
const TEN_HINT = 'Zähl die Stellen (oder die Nullen) nochmal genau.';

export function make(g, sys, tier, key, seed) {
  if (seed == null) seed = newSeed();
  setSeed(seed);
  if (!GEN[g]) throw new Error('Unbekannter Generator ' + g);
  const task = GEN[g](Math.max(1, Math.min(3, tier || 1)), key);
  task.g = g; task.sys = sys; task.skill = g + ':' + sys; task.tier = tier; task.tenHint = TEN_HINT;
  task.seed = seed; task.gen = [g, sys, tier, key || null];
  task.uid = 'u' + seed.toString(36) + g;
  return task;
}

export function answerText(t) {
  if (t.ansText) return t.ansText;
  if (t.kind === 'line') return t.ansLabel;
  if (t.kind === 'choice') return t.opts[t.ans];
  if (t.kind === 'order') return t.ord.map(i => t.items[i]).join(t.asc ? ' < ' : ' > ');
  if (t.kind === 'mark') return t.ans.map(i => t.tokens[i]).join(' | ');
  if (t.kind === 'fill') return t.parts.filter(isF).map(fieldText).join(' · ');
  return '';
}

const L = (name, story, mix) => ({ name, story, mix });
export const PACK = {
  id: 'mathe-zahlen',
  subject: 'mathe',
  title: 'Der Zahlengrat',
  short: 'Zahlen bis 1 Million',
  sub: 'Zahlen bis 1 000 000 · Runden · Kopfrechnen · Römisch und binär',
  villain: 'Dornen-Wirrwarr',
  prolog: 'Der Zahlengrat ist der höchste Fels im Wald. Von oben sah man früher ganz Aurelion. Jetzt kriechen die Ranken des Dornen-Wirrwarrs über die Stufen und fressen Zahlen: Aus 40 000 wird 4 000, aus einer Million ein Dornenknoten. Die Eule landet auf einem Felsvorsprung neben dir. „{hero}, du kletterst. Stufe für Stufe. Ganz oben wartet er.“',
  make, answerText,
  skillName: k => GN[k.split(':')[0]] || k,
  // Für die Sorgfalts-Runde (genau lesen, Fehler finden) und den Elfmeter-Blitz (schnelle, sichere Typen)
  care: [['zpaul', 'rechnen', 2], ['zrundm', 'runden', 2], ['zwortw', 'tafel', 2], ['zcmp', 'ordnen', 2], ['zpaul', 'rechnen', 1]],
  quick: [['zcmp', 'ordnen'], ['zrund', 'runden'], ['zkopf', 'rechnen'], ['znach', 'strahl'], ['zwert', 'tafel']],
  sections: [
    { id: 'tafel', topic: 'Stellentafel', name: 'Die Runensteine', sub: 'Stellentafel, Zahlwörter, Zerlegen', col: '#d98b2b', attack: 'Krallenhieb', gear: 'Runenstein-Splitter',
      story: 'Am Fuß des Grats stehen Runensteine. In jeden ist eine Zahl geritzt, Spalte für Spalte. Die Ranken schieben sich zwischen die Ziffern.',
      lv: [
        L('Die Steintafel', 'Die Eule klopft mit dem Schnabel auf den Stein: „HT, ZT, T, H, Z, E. Jede Ziffer hat ihren Platz. Lies genau.“', [['zst', 'tafel', 1, 2], ['zwert', 'tafel', 1, 2], ['zzerl', 'tafel', 1, 2], ['zwort', 'tafel', 1, 2], ['zwortw', 'tafel', 1, 1]]),
        L('Ranken zwischen den Ziffern', 'Wo eine Spalte leer ist, steht eine Null. Der Wirrwarr hofft, dass du sie vergisst.', [['zst', 'tafel', 2, 2], ['zwert', 'tafel', 2, 1], ['zzerl', 'tafel', 2, 2], ['zwort', 'tafel', 2, 2], ['zwortw', 'tafel', 2, 2]]),
        L('Knobel: Der gebündelte Stein', 'Auf diesem Stein liegen in einer Spalte mehr als neun Zeichen. Zehn davon sind eins in der nächsten Spalte. Bündle richtig.', [['zst', 'tafel', 3, 2], ['zzerl', 'tafel', 3, 2], ['zwort', 'tafel', 3, 1], ['zwortw', 'tafel', 3, 1], ['zwert', 'tafel', 3, 1]]),
      ] },
    { id: 'strahl', topic: 'Zahlenstrahl', name: 'Der Wasserfallpfad', sub: 'Zahlenstrahl und Nachbarzahlen', col: '#2fa8c8', attack: 'Sprungkralle', gear: 'Moos-Kompass',
      story: 'Neben dem Wasserfall führt ein Pfad nach oben. Im Fels sind Kerben wie auf einem Zahlenstrahl. Wer die Schritte falsch zählt, rutscht ab.',
      lv: [
        L('Kerben im Fels', 'Erst zählen, wie groß ein Schritt ist. Dann springen.', [['zline', 'strahl', 1, 2], ['zlesen', 'strahl', 1, 2], ['znach', 'strahl', 1, 2], ['znach', 'strahl', 2, 1]]),
        L('Gischt und Nebel', 'Im Sprühnebel sind nur wenige Zahlen zu sehen. Den Rest musst du dir erschließen.', [['zline', 'strahl', 2, 2], ['zlesen', 'strahl', 2, 2], ['znach', 'strahl', 2, 2], ['znach', 'strahl', 3, 1]]),
        L('Knobel: Der lange Sprung', 'Ganz oben ein Zahlenstrahl bis zur Million. Ein kleiner Strich ist hier riesig.', [['zline', 'strahl', 3, 2], ['zlesen', 'strahl', 3, 2], ['znach', 'strahl', 3, 2]]),
      ] },
    { id: 'runden', topic: 'Runden', name: 'Der Nebelgipfel', sub: 'Runden auf Zehner bis Hunderttausender', col: '#8fa3b8', attack: 'Nebelblick', gear: 'Nebelfeder',
      story: 'Auf dem Gipfel hängt Nebel. Genaue Zahlen sieht man nicht, nur ungefähre. Hier oben gewinnt, wer gut rundet.',
      lv: [
        L('Erster Blick', 'Die Eule: „Schau auf die Ziffer rechts daneben. Bis 4 runter, ab 5 rauf. Mehr ist es nicht.“', [['zrund', 'runden', 1, 3], ['zrundm', 'runden', 1, 2], ['zrund', 'runden', 2, 1], ['zrundb', 'runden', 1, 1]]),
        L('Dichter Nebel', 'Jetzt runden auf Tausender und Zehntausender. Die Ranken verstecken die wichtige Ziffer.', [['zrund', 'runden', 2, 3], ['zrundm', 'runden', 2, 2], ['zrundb', 'runden', 2, 1], ['zrund', 'runden', 3, 1]]),
        L('Knobel: Die Neunerfalle', 'Lauter Neunen. Wenn eine aufrundet, kippen alle. Bleib ruhig.', [['zrund', 'runden', 3, 3], ['zrundm', 'runden', 3, 1], ['zrundb', 'runden', 3, 2]]),
      ] },
    { id: 'ordnen', topic: 'Vergleichen und Ordnen', name: 'Die Felsenstufen', sub: 'Vergleichen, Ordnen, Ziffernkarten', col: '#c0602a', attack: 'Steinsprung', gear: 'Felsklauen',
      story: 'Die Stufen zum Gipfel sind aus Zahlen gebaut. Nur wer die größere erkennt, findet den festen Tritt.',
      lv: [
        L('Fester Tritt', 'Mehr Stellen heißt größer. Gleich viele Stellen? Dann von links vergleichen.', [['zcmp', 'ordnen', 1, 3], ['zord', 'ordnen', 1, 2], ['zziff', 'ordnen', 1, 2]]),
        L('Wackelsteine', 'Die Zahlen sehen sich ähnlich. Zu ähnlich. Genau hinsehen.', [['zcmp', 'ordnen', 2, 2], ['zord', 'ordnen', 2, 2], ['zziff', 'ordnen', 2, 2], ['zcmp', 'ordnen', 3, 1]]),
        L('Knobel: Die Kartenspieler', 'Zwei Füchse spielen mit Ziffernkarten um den Weg nach oben. Leg die besten Zahlen.', [['zziff', 'ordnen', 3, 3], ['zcmp', 'ordnen', 3, 2], ['zord', 'ordnen', 3, 2]]),
      ] },
    { id: 'rechnen', topic: 'Rechnen bis 1 000 000', name: 'Die Hängebrücke', sub: 'Kopfrechnen, Ergänzen, Sachaufgaben, Pauls Patzer', col: '#4fae4f', attack: 'Krallenwirbel', gear: 'Brückenseil',
      story: 'Über die Schlucht führt eine Hängebrücke. Auf dem ersten Brett sitzt Paul der Patzer-Pinguin. Er rechnet schnell, aber schlampig, und will, dass du dasselbe tust.',
      lv: [
        L('Brett für Brett', 'Große Zahlen, kleiner Trick: 34 000 + 25 000 ist wie 34 + 25.', [['zkopf', 'rechnen', 1, 3], ['zerg', 'rechnen', 1, 2], ['zpaul', 'rechnen', 1, 1], ['zsach', 'rechnen', 1, 1]]),
        L('Paul wird frech', 'Paul ruft dir Ergebnisse zu. Einige stimmen. Nicht alle.', [['zkopf', 'rechnen', 2, 2], ['zerg', 'rechnen', 2, 2], ['zpaul', 'rechnen', 2, 2], ['zsach', 'rechnen', 2, 1]]),
        L('Knobel: Die Brücke schwankt', 'Mitten über der Schlucht. Lange Rechnungen, keine Abkürzungen.', [['zkopf', 'rechnen', 3, 2], ['zerg', 'rechnen', 3, 2], ['zpaul', 'rechnen', 3, 1], ['zsach', 'rechnen', 3, 2]]),
      ] },
    { id: 'hoehle', topic: 'Römische Zahlen und Zweiersystem', name: 'Höhle der alten Zeichen', sub: 'Knobel: Römische Zahlen und Zweiersystem', col: '#9b6bd6', attack: 'Runenblitz', gear: 'Höhlenlaterne',
      story: 'Hinter dem Wasserfall liegt eine Höhle. An den Wänden: Zeichen von Leuten, die ganz anders gezählt haben. Wer sie lesen kann, findet einen geheimen Weg.',
      lv: [
        L('Striche an der Wand', 'I, V, X. Mehr brauchten die Römer für kleine Zahlen nicht.', [['rom', 'roem', 1, 3], ['romw', 'roem', 1, 2], ['bin', 'bin', 1, 2]]),
        L('Licht und Schatten', 'Eine Wand aus Kristallen: an, aus, an, an. Nur 0 und 1, und doch jede Zahl.', [['rom', 'roem', 2, 2], ['romw', 'roem', 2, 2], ['bin', 'bin', 2, 2], ['binw', 'bin', 1, 1]]),
        L('Knobel: Das versiegelte Tor', 'Das Tor öffnet sich nur für den, der beide Schriften beherrscht.', [['rom', 'roem', 3, 2], ['romw', 'roem', 3, 1], ['bin', 'bin', 3, 2], ['binw', 'bin', 2, 2]]),
      ] },
  ],
  boss: { name: 'Dornen-Wirrwarr', minutes: 15,
    intro: 'Oben auf dem Grat bricht der Fels auf. Ranken schießen heraus, dazwischen ein gelbes Auge. „Zahlen bis zur Million? Die überwuchere ich alle, {hero}.“',
    tasks: [['zst', 'tafel', 2], ['zwort', 'tafel', 2], ['zwert', 'tafel', 2], ['znach', 'strahl', 2], ['zline', 'strahl', 2], ['zrund', 'runden', 2], ['zrundm', 'runden', 2], ['zcmp', 'ordnen', 2], ['zord', 'ordnen', 2], ['zkopf', 'rechnen', 2], ['zerg', 'rechnen', 2], ['zpaul', 'rechnen', 2]] },
  sheet: () => {
    const rule = (t, b) => `<section class="pn"><h3>${t}</h3>${b}</section>`;
    return [
      rule('Stellentafel', `${sttFig(['3', '4', '5', '2', '0', '6'])}<p>345 206 = 3 HT + 4 ZT + 5 T + 2 H + 0 Z + 6 E. Eine leere Spalte heißt 0, die Null bleibt in der Zahl stehen.</p><p>10 E = 1 Z · 10 Z = 1 H · 10 H = 1 T · 10 T = 1 ZT · 10 ZT = 1 HT · 10 HT = 1 Million</p>`),
      rule('Zahlwörter', '<p>Beim „tausend“ teilen: <b>dreihundertvierundfünfzig</b>tausend<b>zweihundertsechs</b> = 354 206. Achtung: Im Zahlwort kommt der Einer vor dem Zehner (vierundfünfzig = 54).</p>'),
      rule('Zahlenstrahl', '<p>Erst den Schritt bestimmen: Abstand zwischen zwei beschrifteten Strichen geteilt durch die Anzahl der Schritte dazwischen. Dann von der nächsten Zahl aus weiterzählen.</p>'),
      rule('Nachbarzahlen', '<p>Vorgänger und Nachfolger: 39 999 &lt; 40 000 &lt; 40 001. Nachbarhunderter von 45 678: 45 600 &lt; 45 678 &lt; 45 700.</p>'),
      rule('Runden', '<p>Auf die Ziffer rechts neben der Rundungsstelle schauen: 0 bis 4 abrunden, 5 bis 9 aufrunden. Dahinter wird alles 0.</p><p>347 862 auf Tausender: 348 000 · 396 512 auf Zehntausender: 400 000</p>'),
      rule('Vergleichen und Ordnen', '<p>Mehr Stellen = größer. Gleich viele Stellen: von links Ziffer für Ziffer vergleichen, bis eine anders ist.</p><p>Ziffernkarten: größte Zahl = Ziffern von groß nach klein; kleinste Zahl = von klein nach groß, aber die 0 nie nach vorne.</p>'),
      rule('Kopfrechnen', '<p>Mit großen Stellen wie mit kleinen Zahlen rechnen: 340 000 + 25 000 = 340 T + 25 T = 365 T = 365 000.</p><p>Ergänzen in Sprüngen: 637 250 → 638 000 → 640 000 → 700 000 → 1 000 000.</p>'),
      rule('Kontroll-Blick (gegen Paul)', '<ol class="steps"><li>Überschlagen: Passt die Größe?</li><li>Stelle für Stelle nachrechnen, Übertrag nicht vergessen.</li><li>Zahlendreher? Die Ziffern einzeln mit der Aufgabe vergleichen.</li></ol>'),
      rule('Römische Zahlen', '<p>I = 1 · V = 5 · X = 10 · L = 50 · C = 100 · D = 500 · M = 1000</p><p>Kleineres Zeichen vor größerem wird abgezogen: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. MMXXVI = 2026.</p>'),
      rule('Zweiersystem', '<p>Nur 0 und 1. Die Stellen sind von rechts 1, 2, 4, 8, 16, 32, 64, 128 wert. 1011 = 8 + 2 + 1 = 11.</p>'),
    ].join('');
  },
};
export default PACK;
