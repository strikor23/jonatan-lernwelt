// Inhaltspaket „Die Schlucht der Steinwächter“ (Mathe 4. Klasse, Lernzielkontrolle):
// Flex und Flo 4 blau S. 24–34 (Zahlenstrahl und Nachbarzahlen bis 10 000, Vergleichen, Zahlenrätsel,
// Rechnen bis 10 000 im Kopf und schriftlich) und Flex und Flo orange S. 8/9 (Körper und Körpernetze).
import { setSeed, newSeed, rnd, R, pick, shuf } from '../../core/rng.js';
import { fmtDE, fieldText } from '../../core/check.js';
import { lineSVG } from '../../core/tasks.js';

const NB = ' ';
const f = n => fmtDE(n).replace(/ /g, NB);
const F = (ans, suf = '', o) => Object.assign({ ans, suf, w: Math.max(2, fmtDE(ans).length) }, o || {});
const isF = p => p && typeof p === 'object';
const LT = '&lt;', GT = '&gt;', MINUS = '−';
const MAX = 10000;
const digitsOf = n => String(n).split('').map(Number);
const qsum = n => digitsOf(n).reduce((a, b) => a + b, 0);

/* =====================================================================
   1) Zahlenstrahl bis 10 000 (S. 24–25)
   ===================================================================== */
const LINE = {
  1: { ticks: 20, major: 10, mid: 5, lab: 10, us: [100, 500] },
  2: { ticks: 50, major: 10, mid: 5, lab: 10, us: [10, 100, 200] },
  3: { ticks: 100, major: 10, mid: 5, lab: 50, us: [10, 100] },
};
function numberLine(t) {
  const c = LINE[t], u = pick(c.us), span = u * c.ticks, block = u * c.lab;
  const A = R(0, Math.floor((MAX - span) / block)) * block;
  const labels = {}; for (let i = 0; i <= c.ticks; i += c.lab) labels[i] = f(A + i * u);
  let ans; do ans = R(1, c.ticks - 1); while (ans % c.lab === 0);
  const base = A + Math.floor(ans / c.lab) * block, k = ans % c.lab;
  return { ln: { ticks: c.ticks, major: c.major, mid: c.mid, labels }, A, u, ans, v: A + ans * u, base, k, c, block };
}
const lineSteps = L => [`Von ${L.ln.labels[0]} bis ${L.ln.labels[L.c.lab]} sind es ${f(L.block)} in ${L.c.lab} kleinen Schritten. Ein kleiner Strich ist also <b>${f(L.u)}</b>${L.c.lab > 10 ? `, ein langer Strich ${f(L.u * 10)}` : ''}.`,
  `${f(L.base)} + ${L.k} · ${f(L.u)} = <b>${f(L.v)}</b>`];
const LINE_HINT = 'Erst den Schritt bestimmen: Abstand zwischen zwei beschrifteten Strichen geteilt durch die Anzahl der kleinen Schritte dazwischen. Dann von der nächsten beschrifteten Zahl aus weiterzählen.';
function gSlesen(t) {
  const L = numberLine(t);
  return { kind: 'fill', prompt: 'Bei welcher Zahl steht das Fähnchen?', fig: `<div class="lineW static">${lineSVG(L.ln, L.ans)}</div>`, parts: [F(L.v)], hint: LINE_HINT, steps: lineSteps(L) };
}
function gSmark(t) {
  const L = numberLine(t);
  return Object.assign({ kind: 'line', prompt: 'Tippe auf dem Zahlenstrahl die richtige Stelle an.', text: `Markiere <b>${f(L.v)}</b>.`, ans: L.ans, unit: '', ansLabel: f(L.v), hint: LINE_HINT, steps: lineSteps(L) }, L.ln);
}
function gSmitte(t) {
  let a, b;
  if (t === 1) { a = R(0, 8) * 1000; b = a + R(1, Math.floor((MAX - a) / 2000)) * 2000; }
  else if (t === 2) { a = R(10, 180) * 50; b = a + R(1, 20) * 100; }
  else { a = R(100, 900) * 10; b = a + pick([R(1, 9) * 20, R(5, 45) * 100 + 20 * R(0, 4)]); }
  if (b > MAX) b = a + 200;
  const d = b - a, m = a + d / 2;
  return { kind: 'fill', prompt: 'Welche Zahl liegt <b>genau in der Mitte</b>?', fig: midFig(a, b), parts: [`Mitte zwischen ${f(a)} und ${f(b)}:`, F(m)],
    hint: 'Erst den Abstand ausrechnen. Die Hälfte davon gehst du vom Anfang aus weiter.',
    steps: [`Abstand: ${f(b)} ${MINUS} ${f(a)} = ${f(d)}`, `Die Hälfte: ${f(d)} : 2 = ${f(d / 2)}`, `${f(a)} + ${f(d / 2)} = <b>${f(m)}</b>`] };
}
function midFig(a, b) {
  return `<div class="lineW static"><svg viewBox="0 0 860 90" aria-hidden="true"><line class="tk" x1="60" y1="50" x2="800" y2="50" stroke-width="3"/><line class="tk" x1="60" y1="30" x2="60" y2="50" stroke-width="3"/><line class="tk" x1="800" y1="30" x2="800" y2="50" stroke-width="3"/><line class="tk" x1="430" y1="34" x2="430" y2="50" stroke-width="2.2"/><text class="lab" x="60" y="78" text-anchor="middle">${f(a)}</text><text class="lab" x="800" y="78" text-anchor="middle">${f(b)}</text><text class="lab" x="430" y="78" text-anchor="middle">?</text><rect class="hit" x="0" y="0" width="860" height="90"/></svg></div>`;
}
function gSfolge(t) {
  for (;;) {
    let start, rule, name;
    if (t === 1) { const d = pick([50, 100, 500, 1000]) * pick([1, -1]); rule = [d]; name = d > 0 ? `immer plus ${f(d)}` : `immer minus ${f(-d)}`; }
    else if (t === 2) { const d = pick([25, 75, 250, 750, 1111, 125]) * pick([1, -1]); rule = [d]; name = d > 0 ? `immer plus ${f(d)}` : `immer minus ${f(-d)}`; }
    else { const p = pick([100, 200, 500, 1000]), m = pick([50, 100, 300]); if (m >= p) continue; rule = pick([[p, -m], [-m, p]]); name = `abwechselnd ${rule.map(x => (x > 0 ? 'plus ' + f(x) : 'minus ' + f(-x))).join(', dann ')}`; }
    start = t === 1 ? R(1, 90) * 100 : R(20, 380) * 25;
    const seq = [start];
    for (let i = 1; i < 7; i++) seq.push(seq[i - 1] + rule[(i - 1) % rule.length]);
    if (seq.some(x => x < 0 || x > MAX)) continue;
    const shown = t === 3 ? 4 : 3;
    return { kind: 'fill', prompt: 'Finde die Regel und setze die Zahlenfolge fort.', parts: [seq.slice(0, shown).map(f).join(', ') + ',', F(seq[shown]), ',', F(seq[shown + 1]), ',', F(seq[shown + 2])],
      hint: 'Rechne den Unterschied zwischen zwei Nachbarn aus. Wird es mehr oder weniger? Bleibt der Sprung immer gleich?',
      steps: [`Die Regel: ${name}.`, `${seq.slice(shown - 1, shown + 3).map(f).join(' → ').replace(/→ ([^→]+)$/, '→ $1')}`, `Also: <b>${f(seq[shown])}</b>, <b>${f(seq[shown + 1])}</b>, <b>${f(seq[shown + 2])}</b>`] };
  }
}

/* =====================================================================
   2) Nachbarzahlen (S. 26, 28–30)
   ===================================================================== */
const NACH = { 10: 'Nachbarzehner', 100: 'Nachbarhunderter', 1000: 'Nachbartausender' };
const KURZ = { 10: 'NZ', 100: 'NH', 1000: 'NT' };
const VOLL = { 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' };
const num4 = () => R(1001, 9998);
function notMult(u) { let n; do n = num4(); while (n % u === 0); return n; }

function gSvn(t) {
  const rows = [], parts = [], steps = [];
  const used = new Set();
  for (let r = 0; r < 3; r++) {
    let n;
    do {
      if (t === 1) n = num4();
      else n = pick([num4, () => R(2, 9) * 1000, () => R(11, 99) * 100, () => R(2, 9) * 1000 - 1, () => R(11, 99) * 100 - 1, () => R(101, 999) * 10])();
    } while (used.has(n) || n < 1001 || n > 9998);
    used.add(n);
    const vals = [n - 1, n, n + 1];
    const given = t === 1 ? 1 : t === 2 ? (r === 0 ? 1 : pick([0, 2])) : pick([0, 1, 2]);
    rows.push(vals.map((v, i) => (i === given ? { txt: f(v) } : { f: parts.push(F(v)) - 1 })));
    steps.push(`${f(n - 1)} ${LT} ${f(n)} ${LT} ${f(n + 1)}`);
  }
  return { kind: 'fill', prompt: 'Schreib die fehlenden Zahlen in die Tabelle: Vorgänger (V), Zahl und Nachfolger (N).', table: { head: ['V', 'Zahl', 'N'], rows }, parts,
    hint: 'Der Vorgänger ist 1 weniger, der Nachfolger 1 mehr. Steht nur V oder N da, rechnest du zurück. Vorsicht bei Nullen und Neunen!',
    steps: [steps.join(' · ')] };
}
function gSnz(t) {
  const u = pick({ 1: [10, 100], 2: [100, 1000], 3: [10, 100, 1000] }[t]);
  let n;
  if (t === 3) { do n = pick([() => R(1, 9) * 1000 + R(1, 9), () => R(10, 99) * 100 + R(1, 9) * 10 + R(0, 9), () => R(1, 9) * 1000 + 990 + R(1, 9), () => R(1, 9) * 1000 + R(1, 9) * 10])(); while (n % u === 0 || n >= MAX); }
  else n = notMult(u);
  const lo = Math.floor(n / u) * u, hi = lo + u;
  return { kind: 'fill', prompt: `Schreib die beiden <b>${NACH[u]}</b> auf.`, parts: [F(lo), `${LT} ${f(n)} ${LT}`, F(hi)],
    hint: `${NACH[u]} sind die vollen ${VOLL[u]} direkt davor und direkt danach. Alles rechts von der ${VOLL[u]}stelle wird zur 0.`,
    steps: [`Volle ${VOLL[u]} haben hinter der ${VOLL[u]}stelle nur Nullen.`, `<b>${f(lo)}</b> ${LT} ${f(n)} ${LT} <b>${f(hi)}</b>`] };
}
function gSnaeher(t) {
  const u = pick({ 1: [100], 2: [10, 100, 1000], 3: [10, 100, 1000] }[t]);
  let n, mid = false;
  for (;;) {
    n = notMult(u);
    const r = n % u;
    if (t === 3 && R(0, 3) === 0) { n = n - r + u / 2; if (n % u === 0) continue; mid = true; break; }
    if (r * 2 !== u) break;
  }
  const lo = Math.floor(n / u) * u, hi = lo + u, dl = n - lo, dh = hi - n;
  const opts = [f(lo), f(hi)]; if (t === 3) opts.push('beide gleich weit');
  const ans = mid ? 2 : dl < dh ? 0 : 1;
  return { kind: 'choice', prompt: `Welcher <b>${NACH[u]}</b> liegt näher an <b>${f(n)}</b>?`, opts, ans,
    hint: `Bestimme beide ${NACH[u]}. Dann rechne aus, wie weit es jeweils bis dahin ist.`,
    steps: [`${NACH[u]}: ${f(lo)} und ${f(hi)}.`, `Bis ${f(lo)} sind es ${f(dl)}, bis ${f(hi)} sind es ${f(dh)}.`, mid ? '<b>Beide sind gleich weit weg.</b>' : `Näher liegt <b>${f(dl < dh ? lo : hi)}</b>.`] };
}
function gSsprung(t) {
  const u = pick({ 1: [100, 1000], 2: [10, 100, 1000], 3: [10, 100, 1000] }[t]);
  let n; do n = notMult(u); while (n % 10 === 0 && u > 10 && t === 1);
  const lo = Math.floor(n / u) * u, hi = lo + u;
  if (t === 3) {
    // rückwärts: von der Zahl aus gesehen fehlt die Zahl selbst
    const up = R(0, 1) === 1;
    const d = up ? hi - n : n - lo;
    return { kind: 'fill', prompt: `Rückwärts gedacht: Von welcher Zahl aus wurde zum ${up ? 'größeren' : 'kleineren'} <b>${NACH[u]}</b> gesprungen?`, parts: [F(n), `${up ? '+' : MINUS} ${f(d)} = ${f(up ? hi : lo)}`],
      hint: up ? 'Rückwärts denken: Von der Zielzahl ziehst du den Sprung wieder ab.' : 'Rückwärts denken: Zur Zielzahl zählst du den Sprung wieder dazu.',
      steps: [up ? `${f(hi)} ${MINUS} ${f(d)} = <b>${f(n)}</b>` : `${f(lo)} + ${f(d)} = <b>${f(n)}</b>`, `Probe: ${f(n)} ${up ? '+' : MINUS} ${f(d)} = ${f(up ? hi : lo)}`] };
  }
  return { kind: 'fill', prompt: `Sprünge zu den beiden <b>${NACH[u]}n</b>.`, parts: [`${f(n)} +`, F(hi - n), `= ${f(hi)}`, `<br>${f(n)} ${MINUS}`, F(n - lo), `= ${f(lo)}`],
    hint: `Bis zum größeren ${NACH[u]} ergänzen, zum kleineren zurückspringen.`,
    steps: [`Zum größeren: ${f(n)} + <b>${f(hi - n)}</b> = ${f(hi)}`, `Zum kleineren: ${f(n)} ${MINUS} <b>${f(n - lo)}</b> = ${f(lo)}`] };
}
function gSkette(t) {
  const back = t === 3 || (t === 2 && R(0, 1) === 1);
  const T = R(1, 9), h = R(1, back ? 9 : 8), z = R(1, back ? 9 : 8), e = R(1, 9);
  const n = T * 1000 + h * 100 + z * 10 + e;
  let jumps, ends;
  if (!back) { const a = 10 - e, b = (10 - z - 1) * 10, c = (10 - h - 1) * 100; jumps = [a, b, c]; ends = [n + a, n + a + b, n + a + b + c]; }
  else { jumps = [e, z * 10, h * 100]; ends = [n - e, n - e - z * 10, T * 1000]; }
  const op = back ? MINUS : '+';
  const parts = [`${f(n)} ${op}`, F(jumps[0]), op, F(jumps[1]), op, F(jumps[2]), `= ${f(ends[2])}`];
  return { kind: 'fill', prompt: `${back ? 'Zurück' : 'Vor'}: erst zum Nachbarzehner, dann zum Nachbarhunderter und zum Schluss zum Nachbartausender.`, parts,
    hint: back ? 'Erst die Einer wegnehmen, dann die Zehner, dann die Hunderter.' : 'Erst bis zum nächsten vollen Zehner ergänzen, dann bis zum vollen Hunderter, dann bis zum vollen Tausender.',
    steps: [`${f(n)} ${op} ${f(jumps[0])} = ${f(ends[0])}`, `${f(ends[0])} ${op} ${f(jumps[1])} = ${f(ends[1])}`, `${f(ends[1])} ${op} ${f(jumps[2])} = ${f(ends[2])}`, `Die Sprünge: <b>${f(jumps[0])}</b>, <b>${f(jumps[1])}</b>, <b>${f(jumps[2])}</b>`] };
}
function gStab(t) {
  let n; do n = t === 1 ? notMult(10) : pick([() => notMult(10), () => R(1, 9) * 1000 + R(0, 9) * 10 + R(1, 9), () => R(1, 9) * 1000 + 900 + R(91, 99)])(); while (n % 10 === 0 || n >= 9999 || n < 1001);
  const nt = [Math.floor(n / 1000) * 1000, Math.floor(n / 1000) * 1000 + 1000], nh = [Math.floor(n / 100) * 100, Math.floor(n / 100) * 100 + 100], nz = [Math.floor(n / 10) * 10, Math.floor(n / 10) * 10 + 10];
  const vals = [nt[0], nh[0], nz[0], n - 1, n, n + 1, nz[1], nh[1], nt[1]];
  const parts = [];
  const lab = ['Tausender', 'Hunderter', 'Zehner', 'V und N'];
  const rows = [3, 2, 1, 0].map(k => [{ txt: lab[3 - k] }, { f: parts.push(F(vals[3 - k])) - 1 }, { f: parts.push(F(vals[5 + k])) - 1 }]);
  return { kind: 'fill', prompt: `Trag die Nachbarzahlen von <b>${f(n)}</b> ein.`, table: { head: ['Nachbar-', 'kleiner', 'größer'], rows }, parts,
    hint: 'V und N sind nur 1 weg. Die Nachbarzehner, -hunderter und -tausender sind volle Zehner, Hunderter und Tausender: einer davor, einer danach.',
    steps: [`${vals.slice(0, 4).map(v => `<b>${f(v)}</b>`).join(' ' + LT + ' ')} ${LT} ${f(n)} ${LT} ${vals.slice(5).map(v => `<b>${f(v)}</b>`).join(' ' + LT + ' ')}`] };
}

/* =====================================================================
   3) Vergleichen und Ordnen (S. 27)
   ===================================================================== */
const SYM = ['<', '=', '>'];
const symOf = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const html = s => s.replace('<', LT).replace('>', GT);
function gScmp(t) {
  let a, b, A, B, steps;
  if (t === 1) {
    a = R(1000, 9999); const ds = digitsOf(a), i = R(0, 2);
    if (ds[i] === ds[i + 1]) ds[i + 1] = (ds[i + 1] + R(1, 8)) % 10;
    [ds[i], ds[i + 1]] = [ds[i + 1], ds[i]];
    if (ds[0] === 0) ds[0] = 1;
    b = Number(ds.join('')); if (b === a) b = a + 10;
    A = f(a); B = f(b);
    steps = ['Gleich viele Stellen. Von links vergleichen, bis eine Ziffer anders ist.', `<b>${f(a)} ${html(symOf(a, b))} ${f(b)}</b>`];
  } else if (t === 2) {
    const k = R(0, 3);
    if (k === 0) { a = R(1, 9) * 1000; b = a - 1; }
    else if (k === 1) { a = R(1000, 9999); b = a; }
    else if (k === 2) { a = R(100, 999); b = Number(String(a).split('').reverse().join('') + R(0, 9)); if (b > MAX) b = 9999; }
    else { a = R(1000, 9899); b = a + pick([-1, 1]) * pick([10, 50, 100]); }
    if (R(0, 1)) [a, b] = [b, a];
    A = f(a); B = f(b);
    steps = [String(a).length !== String(b).length ? 'Die Zahl mit mehr Stellen ist größer.' : 'Gleich viele Stellen. Von links vergleichen, bis eine Ziffer anders ist.', `<b>${f(a)} ${html(symOf(a, b))} ${f(b)}</b>`];
  } else {
    a = R(1000, 9999);
    const T = Math.floor(a / 1000), rest = a % 1000;
    A = rest ? `${f(T * 1000)} + ${f(rest)}` : `${f(T * 1000)} + 0`;
    b = pick([a, a, a + pick([1, -1]) * pick([1, 10, 100, 900, 90]), Number(String(T) + String(rest).padStart(3, '0').split('').reverse().join(''))]);
    if (b < 1000 || b > MAX) b = a;
    B = f(b);
    steps = [`Erst die linke Seite ausrechnen: ${A} = ${f(a)}`, `<b>${f(a)} ${html(symOf(a, b))} ${f(b)}</b>`];
  }
  return { kind: 'choice', sym: 1, prompt: 'Setze das richtige Zeichen ein: &lt;, = oder &gt;', fig: `<div class="eq"><span>${A}</span><span class="sep">▢</span><span>${B}</span></div>`, opts: SYM.map(html), ans: SYM.indexOf(symOf(a, b)),
    hint: t === 3 ? 'Rechne die linke Seite erst aus. Dann Ziffer für Ziffer von links vergleichen.' : 'Erst die Anzahl der Stellen vergleichen. Sind es gleich viele, dann von links Ziffer für Ziffer.', steps };
}
function gSord(t) {
  for (;;) {
    let nums;
    if (t === 1) nums = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).map(T => T * 1000 + R(0, 999));
    else if (t === 2) { const d = shuf([...Array(10).keys()]).slice(0, 4); nums = Array.from({ length: 5 }, () => Number(shuf(d).join(''))); }
    else { const T = R(1, 9) * 1000, H = R(0, 8) * 100; nums = Array.from({ length: 5 }, () => T + H + R(0, 1) * 100 + R(0, 99)); }
    nums = [...new Set(nums)].filter(x => x >= 1000 && x <= MAX);
    if (nums.length < 5) continue;
    const asc = R(0, 1) === 1;
    const ord = nums.map((x, i) => i).sort((i, j) => (asc ? nums[i] - nums[j] : nums[j] - nums[i]));
    return { kind: 'order', prompt: `Ordne der Größe nach. Fang mit der <b>${asc ? 'kleinsten' : 'größten'}</b> Zahl an.`, items: nums.map(f), ord, asc,
      hint: 'Erst die Tausender vergleichen. Sind die gleich, die Hunderter, dann die Zehner, dann die Einer.',
      steps: [ord.map(i => f(nums[i])).join(asc ? ` ${LT} ` : ` ${GT} `)] };
  }
}
function gSpass(t) {
  const u = pick([100, 100, 10, 1000]);
  const stp = u === 1000 ? 100 : u === 100 ? 50 : 10;
  const a = R(Math.ceil(1000 / stp), Math.floor((MAX - 3 * u) / stp)) * stp;
  const b = a + (t === 1 ? u : R(1, 3) * u);
  const lo = a + 1, hi = b - 1;
  if (t === 3) {
    return { kind: 'fill', prompt: `Wie viele Zahlen passen? <b>${f(a)} ${LT} ▢ ${LT} ${f(b)}</b>`, parts: [F(hi - lo + 1, 'Zahlen')],
      hint: 'Die Grenzen selbst passen nicht. Zähl von der ersten passenden bis zur letzten passenden Zahl.',
      steps: [`Passend sind alle Zahlen von ${f(lo)} bis ${f(hi)}.`, `${f(hi)} ${MINUS} ${f(lo)} + 1 = <b>${f(hi - lo + 1)}</b>`] };
  }
  const desc = t === 2 && R(0, 1);
  return { kind: 'fill', prompt: `Welche Zahlen passen? <b>${desc ? `${f(b)} ${GT} ▢ ${GT} ${f(a)}` : `${f(a)} ${LT} ▢ ${LT} ${f(b)}`}</b>`, parts: ['Alle Zahlen von', F(lo), 'bis', F(hi)],
    hint: '„Kleiner als“ und „größer als“: Die Grenzzahlen selbst gehören nicht dazu. Die erste passende ist 1 mehr als die kleine Grenze.',
    steps: [`Die kleine Grenze ist ${f(a)}, die große ${f(b)}. Beide gehören nicht dazu.`, `Passend: alle Zahlen von <b>${f(lo)}</b> bis <b>${f(hi)}</b>.`] };
}
const allDiff = n => new Set(String(n)).size === String(n).length;
const allSame = n => new Set(String(n)).size === 1;
function gSnext(t) {
  if (t === 3) {
    for (;;) {
      const mode = R(0, 1);
      if (mode === 0) {
        const X = R(11, 99) * 100 + pick([0, 0, R(0, 99)]);
        let ans = X - 1; while (ans > 999 && !allDiff(ans)) ans--;
        if (ans < 1000 || ans === X - 1) continue;
        return { kind: 'fill', prompt: `Knobel: Welche ist die <b>größte</b> vierstellige Zahl, die kleiner als <b>${f(X)}</b> ist und <b>lauter verschiedene Ziffern</b> hat?`, parts: [F(ans)],
          hint: 'Fang knapp unter der Grenze an. Die vorderen Ziffern so groß wie möglich lassen, hinten die größten Ziffern nehmen, die noch frei sind.',
          steps: [`Knapp unter ${f(X)} haben die Zahlen doppelte Ziffern, bis ${f(ans)}.`, `<b>${f(ans)}</b>: alle vier Ziffern verschieden.`] };
      }
      const X = R(1100, 8800);
      let ans = X + 1; while (!allSame(ans)) ans++;
      return { kind: 'fill', prompt: `Knobel: Welche ist die <b>kleinste</b> Zahl, die größer als <b>${f(X)}</b> ist und <b>vier gleiche Ziffern</b> hat?`, parts: [F(ans)],
        hint: 'Zahlen mit vier gleichen Ziffern: 1111, 2222, 3333, … Welche kommt als nächste nach der Grenze?',
        steps: [`Vier gleiche Ziffern: … ${f(ans - 1111)}, ${f(ans)}, …`, `Die erste über ${f(X)} ist <b>${f(ans)}</b>.`] };
    }
  }
  const big = R(0, 1) === 1;
  const X = t === 1 ? R(1001, 9998) : pick([R(2, 9) * 1000, R(11, 99) * 100, R(1, 9) * 1000 - 1, R(101, 999) * 10]);
  const ans = big ? X - 1 : X + 1;
  return { kind: 'fill', prompt: big ? `Welche ist die <b>größte</b> Zahl, die passt? <b>${f(X)} ${GT} ▢</b>` : `Welche ist die <b>kleinste</b> Zahl, die passt? <b>${f(X)} ${LT} ▢</b>`, parts: [F(ans)],
    hint: big ? 'Kleiner als die Zahl, aber so groß wie möglich: genau 1 weniger.' : 'Größer als die Zahl, aber so klein wie möglich: genau 1 mehr.',
    steps: [big ? `${f(X)} ${MINUS} 1 = <b>${f(ans)}</b>` : `${f(X)} + 1 = <b>${f(ans)}</b>`] };
}

/* =====================================================================
   4) Zahlenrätsel (S. 26, 30)
   ===================================================================== */
const SCHRITT = { 10: '10er', 100: '100er', 1000: '1000er' };
const ZW = ['null', 'einen', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const sameCount = n => { const c = {}; for (const d of String(n)) c[d] = (c[d] || 0) + 1; return Math.max(...Object.values(c)); };
const RIDDLE = {
  nach: () => { const n = R(1001, 9999); return { clues: [`Der Nachfolger der Zahl ist ${f(n + 1)}.`], ans: n, way: [`Der Nachfolger ist 1 <b>mehr</b> als die Zahl. Also ist die Zahl 1 weniger: ${f(n + 1)} ${MINUS} 1 = <b>${f(n)}</b>.`], hint: 'Achtung, Umkehr! Der Nachfolger kommt nach der Zahl. Die Zahl selbst ist also 1 kleiner.' }; },
  vor: () => { const n = R(1001, 9999); return { clues: [`Der Vorgänger der Zahl ist ${f(n - 1)}.`], ans: n, way: [`Der Vorgänger ist 1 <b>weniger</b> als die Zahl. Also ist die Zahl 1 mehr: ${f(n - 1)} + 1 = <b>${f(n)}</b>.`], hint: 'Achtung, Umkehr! Der Vorgänger kommt vor der Zahl. Die Zahl selbst ist also 1 größer.' }; },
  schritt: () => { const u = pick([10, 100, 1000]), k = R(2, 9), after = R(0, 1) === 1; let s; if (after) { s = (u === 1000 ? R(0, 9 - k) * 1000 : R(10, Math.floor((MAX - k * u) / u)) * u); } else { s = (u === 1000 ? R(k + 1, 10) * 1000 : R(Math.ceil((k * u + 1000) / u), MAX / u) * u); } const n = after ? s + k * u : s - k * u; return { clues: [`Die Zahl liegt ${ZW[k] === 'einen' ? 'einen' : ZW[k]} ${SCHRITT[u]}-Schritte ${after ? 'nach' : 'vor'} ${f(s)}.`], ans: n, way: [`${k} ${SCHRITT[u]}-Schritte sind ${f(k * u)}.`, `${f(s)} ${after ? '+' : MINUS} ${f(k * u)} = <b>${f(n)}</b>`], hint: `Rechne erst aus, wie viel ${ZW[k]} ${SCHRITT[u]}-Schritte zusammen sind. „Nach“ heißt plus, „vor“ heißt minus.` }; },
  nzein: () => { const lo = R(101, 999) * 10, e = R(1, 9); return { clues: [`Die Zahl hat die Nachbarzehner ${f(lo)} und ${f(lo + 10)}.`, `Der Einer ist ${e}.`], ans: lo + e, way: [`Zwischen ${f(lo)} und ${f(lo + 10)} liegen ${f(lo + 1)} bis ${f(lo + 9)}.`, `Einer ${e}: <b>${f(lo + e)}</b>`], hint: 'Die Zehner kennst du schon von den Nachbarzehnern. Es fehlt nur noch der Einer.' }; },
  gleich3: () => { for (;;) { const lo = R(100, 998) * 10; const c = []; for (let x = lo + 1; x < lo + 10; x++) if (sameCount(x) === 3) c.push(x); if (c.length !== 1) continue; return { clues: [`Die Zahl liegt zwischen ${f(lo)} und ${f(lo + 10)}.`, 'Sie hat drei gleiche Ziffern.'], ans: c[0], way: [`Infrage kommen ${f(lo + 1)} bis ${f(lo + 9)}.`, `Nur <b>${f(c[0])}</b> hat drei gleiche Ziffern.`], hint: 'Schreib dir die Zahlen dazwischen auf und zähle bei jeder die gleichen Ziffern.' }; } },
  nhnah: () => { const lo = R(11, 98) * 100, near = R(0, 1) === 1; const ans = near ? lo + 99 : lo + 11; return { clues: [`Die Zahl hat die Nachbarhunderter ${f(lo)} und ${f(lo + 100)}.`, 'Der Einer und der Zehner sind gleich.', `Sie liegt möglichst nah an ${f(near ? lo + 100 : lo)}.`], ans, way: [`Einer und Zehner gleich: ${f(lo + 11)}, ${f(lo + 22)}, …, ${f(lo + 99)}.`, `Am nächsten an ${f(near ? lo + 100 : lo)}: <b>${f(ans)}</b>`], hint: 'Einer und Zehner gleich heißt: …11, …22, …33 bis …99. Welche davon liegt am nächsten an der genannten Zahl?' }; },
  ntdiff: () => { const u = pick([100, 1000]), big = R(0, 1) === 1; for (;;) { const T = (u === 1000 ? R(2, 9) : R(11, 98)) * u, d = R(1, u - 1); if (d % 10 === 0 && u === 100) continue; const n = big ? T - d : T + d; if (n < 1001 || n > 9999) continue; const nb = Math.floor(n / u) * u; if (nb !== T && nb + u !== T) continue; return { clues: [`Ein ${NACH[u]} der Zahl heißt ${f(T)}.`, `Er ist um ${f(d)} ${big ? 'größer' : 'kleiner'} als die Zahl.`], ans: n, way: [`Der ${NACH[u]} ist ${big ? 'größer' : 'kleiner'}, also ist die Zahl ${big ? 'kleiner' : 'größer'}.`, `${f(T)} ${big ? MINUS : '+'} ${f(d)} = <b>${f(n)}</b>`], hint: `Achtung, Umkehr! Ist der ${NACH[u]} größer als die Zahl, dann ist die Zahl kleiner. Also rechnest du ${big ? 'minus' : 'plus'}.` }; } },
  vor4: () => { const d = R(1, 9), up = R(0, 1) === 1; if (up && d === 1) return RIDDLE.vor4(); const s = d * 1111, n = up ? s - 1 : s + 1; return { clues: [`Der ${up ? 'Nachfolger' : 'Vorgänger'} der Zahl hat vier gleiche Ziffern.`, `Er liegt zwischen ${f(d * 1000)} und ${f(d * 1000 + 1000)}.`], ans: n, way: [`Vier gleiche Ziffern zwischen ${f(d * 1000)} und ${f(d * 1000 + 1000)}: ${f(s)}. Das ist der ${up ? 'Nachfolger' : 'Vorgänger'}.`, `Die Zahl ist also ${f(s)} ${up ? MINUS : '+'} 1 = <b>${f(n)}</b>`], hint: `Erst den ${up ? 'Nachfolger' : 'Vorgänger'} finden. Dann aufpassen: Die gesuchte Zahl ist 1 ${up ? 'kleiner' : 'größer'}!` }; },
};
const RID_TIER = { 1: ['nach', 'vor', 'schritt', 'nzein', 'nach', 'vor'], 2: ['nach', 'vor', 'gleich3', 'nhnah', 'ntdiff', 'schritt'], 3: ['ntdiff', 'nhnah', 'vor4', 'gleich3', 'vor4'] };
function gSrat(t, key) {
  const k = RIDDLE[key] ? key : pick(RID_TIER[t]);
  const r = RIDDLE[k]();
  return { kind: 'fill', prompt: 'Wie heißt die Zahl?', text: r.clues.join(' '), parts: ['Lösung:', F(r.ans)], hint: r.hint, steps: r.way, tpl: k };
}

/* =====================================================================
   5) Rechnen bis 10 000 im Kopf (S. 31–32, 34)
   ===================================================================== */
const expr = (a, op, b) => `${f(a)} ${op} ${f(b)}`;
function gRkopf(t) {
  for (;;) {
    let a, b, op = pick(['+', MINUS]), steps;
    const k = t === 1 ? R(0, 1) : t === 2 ? R(1, 2) : R(2, 3);
    if (k === 0) { // über den Tausender: nur Hunderter
      a = R(1, 89) * 100; b = R(2, 9) * 100;
      if (op === MINUS && a % 1000 >= b) continue; if (op === '+' && (a % 1000) + b < 1000) continue;
    } else if (k === 1) { // über den Hunderter
      a = R(101, 989) * 10; b = R(2, 9) * 10;
      if (op === MINUS && a % 100 >= b) continue; if (op === '+' && (a % 100) + b < 100) continue;
    } else if (k === 2) { // Tausender und eine Zahl
      a = R(2, 9) * 1000; b = R(1001, 8999);
      if (op === MINUS ? b >= a : a + b > MAX) continue;
      if (op === '+' && R(0, 1)) [a, b] = [R(1001, 8999), R(1, 8) * 1000];
      if (op === '+' && a + b > MAX) continue;
    } else { // „auf deinem Weg“: Hunderter und Zehner über den Tausender
      a = R(31, 99) * 10 + (R(0, 1) ? R(1, 8) * 100 : 0); b = R(31, 99) * 10;
      if (a % 10 || b % 10) continue;
      if (op === MINUS && (b >= a || a < 1000)) continue;
      if (op === '+' && (a + b < 1000 || a + b > MAX)) continue;
    }
    const r = op === '+' ? a + b : a - b;
    if (r < 0 || r > MAX) continue;
    // Lösungsweg: erst bis zur vollen Stelle, dann den Rest
    const u = k === 1 ? 100 : 1000;
    const to = op === '+' ? Math.ceil(a / u) * u : Math.floor(a / u) * u;
    const first = Math.abs(to - a);
    if (k <= 1 && first > 0 && first < b) steps = [`${f(a)} ${op} ${f(first)} = ${f(to)}`, `${f(to)} ${op} ${f(b - first)} = <b>${f(r)}</b>`];
    else { const hi = Math.floor(b / 100) * 100, lo = b - hi; steps = lo && hi ? [`${f(a)} ${op} ${f(hi)} = ${f(op === '+' ? a + hi : a - hi)}`, `${f(op === '+' ? a + hi : a - hi)} ${op} ${f(lo)} = <b>${f(r)}</b>`] : [`${expr(a, op, b)} = <b>${f(r)}</b>`]; }
    return { kind: 'fill', prompt: k === 3 ? 'Rechne auf deinem Weg.' : 'Rechne im Kopf.', parts: [`${expr(a, op, b)} =`, F(r)],
      hint: k <= 1 ? `Erst bis zum vollen ${k === 0 ? 'Tausender' : 'Hunderter'} rechnen, dann den Rest.` : 'Zerleg die zweite Zahl in Tausender, Hunderter und den Rest und rechne Schritt für Schritt.', steps };
  }
}
function gRgesch(t) {
  for (;;) {
    const add = R(0, 1) === 1;
    let b, near, d;
    if (t === 1) { near = R(2, 9) * 100; d = -10; }
    else if (t === 2) { near = pick([R(2, 9) * 100, R(1, 4) * 1000]); d = pick([-1, -10]); }
    else { near = pick([R(2, 9) * 100, R(1, 4) * 1000]); d = pick([-1, -10, 1, 10]); }
    b = near + d;
    const a = R(1100, 9800);
    const r = add ? a + b : a - b;
    if (r < 0 || r > MAX) continue;
    const s1 = add ? a + near : a - near;
    const op2 = (add ? d < 0 : d > 0) ? MINUS : '+';
    return { kind: 'fill', prompt: 'Rechne geschickt.', parts: [`${expr(a, add ? '+' : MINUS, b)} =`, F(r)],
      hint: `${f(b)} liegt ganz nah an ${f(near)}. Rechne erst mit ${f(near)} und korrigiere dann um ${Math.abs(d)}.`,
      steps: [`Statt ${f(b)} erst ${f(near)}: ${expr(a, add ? '+' : MINUS, near)} = ${f(s1)}`, `Dann ${op2 === '+' ? `${Math.abs(d)} dazu` : `${Math.abs(d)} weg`}: ${f(s1)} ${op2} ${Math.abs(d)} = <b>${f(r)}</b>`] };
  }
}
function gRweg(t) {
  for (;;) {
    const add = R(0, 1) === 1, near = pick([R(2, 9) * 100, R(1, 3) * 1000]), dd = t === 1 ? -1 : pick([-1, 1, -10, 10]), b = near + dd, a = R(1500, 8500);
    const r = add ? a + b : a - b; if (r < 0 || r > MAX) continue;
    const opA = add ? '+' : MINUS, k = Math.abs(dd);
    const corr = (add ? dd > 0 : dd < 0) ? '+' : MINUS;   // richtige Korrektur
    const anti = corr === '+' ? MINUS : '+';
    const cand = [`${f(a)} ${opA} ${f(near)} ${corr} ${k}`, `${f(a)} ${opA} ${f(near)} ${anti} ${k}`, `${f(a)} ${opA === '+' ? MINUS : '+'} ${f(near)} ${corr} ${k}`, `${f(a)} ${opA} ${f(near)} ${corr} ${k === 1 ? 10 : 1}`];
    const opts = shuf(cand.slice());
    return { kind: 'choice', prompt: `Welcher Rechenweg passt zu <b>${expr(a, opA, b)}</b>?`, opts, ans: opts.indexOf(cand[0]),
      hint: `${f(b)} ist ${k} ${dd < 0 ? 'weniger' : 'mehr'} als ${f(near)}. Hast du mit ${f(near)} gerechnet, war das ${add ? (dd < 0 ? 'zu viel dazu' : 'zu wenig dazu') : (dd < 0 ? 'zu viel weg' : 'zu wenig weg')}.`,
      steps: [`Richtig ist: <b>${cand[0]}</b>`, `${expr(a, opA, b)} = ${f(r)}`] };
  }
}
const BEGR = {
  summe: () => { const a = R(1000, 7000), b = R(100, MAX - a - 1); return { q: `Die beiden Summanden sind ${f(a)} und ${f(b)}. Wie heißt die Summe?`, ans: a + b, way: `Summe = Summand + Summand: ${f(a)} + ${f(b)} = <b>${f(a + b)}</b>` }; },
  diff: () => { const m = R(2000, 9999), s = R(100, m - 100); return { q: `Der Minuend ist ${f(m)}, der Subtrahend ist ${f(s)}. Wie heißt die Differenz?`, ans: m - s, way: `Differenz = Minuend ${MINUS} Subtrahend: ${f(m)} ${MINUS} ${f(s)} = <b>${f(m - s)}</b>` }; },
  summand: () => { const a = R(1000, 8000), c = R(a + 100, MAX); return { q: `Der eine Summand ist ${f(a)}. Die Summe ist ${f(c)}. Wie heißt der andere Summand?`, ans: c - a, way: `Fehlender Summand = Summe ${MINUS} Summand: ${f(c)} ${MINUS} ${f(a)} = <b>${f(c - a)}</b>` }; },
  minuend: () => { const d = R(500, 6000), s = R(100, MAX - d); return { q: `Die Differenz ist ${f(d)}, der Subtrahend ist ${f(s)}. Wie heißt der Minuend?`, ans: d + s, way: `Minuend = Differenz + Subtrahend: ${f(d)} + ${f(s)} = <b>${f(d + s)}</b>` }; },
  subtr: () => { const m = R(2000, 9999), d = R(100, m - 100); return { q: `Der Minuend ist ${f(m)}, die Differenz ist ${f(d)}. Wie heißt der Subtrahend?`, ans: m - d, way: `Subtrahend = Minuend ${MINUS} Differenz: ${f(m)} ${MINUS} ${f(d)} = <b>${f(m - d)}</b>` }; },
};
const BEG_TIER = { 1: ['summe', 'diff'], 2: ['summand', 'minuend', 'summe', 'diff'], 3: ['summand', 'minuend', 'subtr'] };
function gRbegriff(t) {
  const b = BEGR[pick(BEG_TIER[t])]();
  return { kind: 'fill', prompt: 'Rätsel mit Fachbegriffen.', text: b.q, parts: ['Lösung:', F(b.ans)],
    hint: 'Plusaufgabe: Summand + Summand = Summe. Minusaufgabe: Minuend − Subtrahend = Differenz.', steps: [b.way] };
}
function gRbegwahl(t) {
  const add = R(0, 1) === 1;
  let a, b; do { a = R(1000, 8000); b = R(100, 1999); } while (add ? a + b > MAX : b >= a);
  const c = add ? a + b : a - b;
  if (new Set([a, b, c]).size < 3) return gRbegwahl(t);
  const pos = R(0, 2);
  const names = add ? ['Summand', 'Summand', 'Summe'] : ['Minuend', 'Subtrahend', 'Differenz'];
  const which = [a, b, c][pos];
  const opts = add ? ['Summand', 'Summe', 'Minuend', 'Differenz'] : ['Minuend', 'Subtrahend', 'Differenz', 'Summe'];
  return { kind: 'choice', prompt: `Wie heißt die Zahl <b>${f(which)}</b> in dieser Aufgabe?`, fig: `<div class="eq"><span>${expr(a, add ? '+' : MINUS, b)} = ${f(c)}</span></div>`, opts, ans: opts.indexOf(names[pos]),
    hint: 'Plus: Summand + Summand = Summe. Minus: Minuend − Subtrahend = Differenz.',
    steps: [add ? `${f(a)} (Summand) + ${f(b)} (Summand) = ${f(c)} (Summe)` : `${f(a)} (Minuend) ${MINUS} ${f(b)} (Subtrahend) = ${f(c)} (Differenz)`, `${f(which)} ist hier: <b>${names[pos]}</b>`] };
}
const PAECK = {
  plus1: d => ({ rule: `Ein Summand wird immer um ${d} größer, die Summe wird auch um ${d} größer.`, mk: (a, b, i) => [a + i * d, '+', b] }),
  plus2: d => ({ rule: `Ein Summand wird um ${d} größer, der andere um ${d} kleiner. Die Summe bleibt gleich.`, mk: (a, b, i) => [a + i * d, '+', b - i * d] }),
  minS: d => ({ rule: `Der Subtrahend wird immer um ${d} größer, die Differenz wird um ${d} kleiner.`, mk: (a, b, i) => [a, MINUS, b + i * d] }),
  minM: d => ({ rule: `Der Minuend wird immer um ${d} größer, die Differenz wird auch um ${d} größer.`, mk: (a, b, i) => [a + i * d, MINUS, b] }),
};
const PAECK_TIER = { 1: ['plus1', 'minM'], 2: ['plus1', 'minS', 'minM'], 3: ['plus2', 'minS', 'plus1', 'minM'] };
function paeckchen(t, key) {
  for (;;) {
    const k = key || pick(PAECK_TIER[t]), d = pick([10, 20, 5, 100, 50]), P = PAECK[k](d);
    const a = R(1000, 7000), b = R(200, 2500);
    const rows = [0, 1, 2, 3].map(i => P.mk(a, b, i));
    const res = rows.map(([x, op, y]) => (op === '+' ? x + y : x - y));
    if (res.some(r => r < 0 || r > MAX) || rows.some(([x, , y]) => x < 0 || y < 0)) continue;
    return { k, d, rows, res, rule: P.rule };
  }
}
function gRpaeck(t) {
  const p = paeckchen(t);
  const parts = p.res.map(r => F(r));
  return { kind: 'fill', prompt: 'Rechne das Päckchen. Erkennst du, wie es weitergeht?', table: { head: ['Aufgabe', 'Ergebnis'], rows: p.rows.map(([x, op, y], i) => [{ txt: `${f(x)} ${op} ${f(y)} =` }, { f: i }]) }, parts,
    hint: 'Rechne die erste Aufgabe genau. Dann schau, was sich von Zeile zu Zeile ändert. Das Ergebnis ändert sich passend dazu.',
    steps: [p.rule, p.rows.map(([x, op, y], i) => `${f(x)} ${op} ${f(y)} = <b>${f(p.res[i])}</b>`).join(' · ')] };
}
function gRregel(t) {
  const p = paeckchen(t);
  const others = Object.keys(PAECK).filter(k => k !== p.k).map(k => PAECK[k](p.d).rule);
  const opts = shuf([p.rule, ...shuf(others).slice(0, 2)]);
  return { kind: 'choice', prompt: 'Welche Beschreibung passt zum Päckchen?', fig: `<div class="scroll"><table class="tbl">${p.rows.map(([x, op, y], i) => `<tr><td>${f(x)} ${op} ${f(y)} = ${f(p.res[i])}</td></tr>`).join('')}</table></div>`, opts, ans: opts.indexOf(p.rule),
    hint: 'Vergleiche Zeile für Zeile: Welche Zahl ändert sich, um wie viel, und was passiert mit dem Ergebnis? Denk an die Fachbegriffe.',
    steps: [`Richtig: <b>${p.rule}</b>`] };
}

/* =====================================================================
   6) Schriftlich rechnen (S. 33–34)
   ===================================================================== */
const COLS = ['T', 'H', 'Z', 'E'];
const pad4 = n => String(n).padStart(4, ' ').split('');
// Stellenwert-Tafel für schriftliche Rechnungen (Ziffern rechtsbündig)
function colTable(rows, op, opts = {}) {
  const W = opts.w || 4;
  const head = (W === 5 ? ['ZT'] : []).concat(COLS);
  const cell = c => `<td>${c === ' ' ? '' : c}</td>`;
  const tr = (cls, cells, first = '') => `<tr class="${cls}"><td class="op">${first}</td>${cells.map(cell).join('')}</tr>`;
  const body = rows.map((r, i) => tr(i === 0 ? 'za' : 'zb', String(r.v).padStart(W, ' ').slice(-W).split(''), i ? op : '')).join('')
    + (opts.carry ? `<tr class="ue"><td class="op"></td>${opts.carry.slice(0, W).map(c => `<td><small>${c || ''}</small></td>`).join('')}</tr>` : '')
    + (opts.res != null ? tr('zr', String(opts.res).padStart(W, ' ').split('')) : '');
  return `<div class="scroll"><table class="tbl col"><thead><tr><th></th>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function addSteps(nums) {
  const L = 4; let carry = 0; const s = [];
  for (let p = 0; p < L; p++) {
    const ds = nums.map(n => Math.floor(n / 10 ** p) % 10);
    const sum = ds.reduce((a, b) => a + b, 0) + carry;
    s.push(`${COLS[3 - p]}: ${ds.join(' + ')}${carry ? ` + ${carry} (Übertrag)` : ''} = ${sum}${sum >= 10 ? `, schreibe ${sum % 10}, Übertrag ${Math.floor(sum / 10)}` : ''}`);
    carry = Math.floor(sum / 10);
  }
  if (carry) s.push(`Der letzte Übertrag ${carry} kommt nach vorn.`);
  return s;
}
function subSteps(a, b) {
  let carry = 0; const s = [];
  for (let p = 0; p < 4; p++) {
    const x = Math.floor(a / 10 ** p) % 10, y = Math.floor(b / 10 ** p) % 10;
    if (Math.floor(a / 10 ** p) === 0) break;
    const yy = y + carry;
    if (x >= yy) { s.push(`${COLS[3 - p]}: ${x} ${MINUS} ${y}${carry ? ` ${MINUS} 1 (Übertrag)` : ''} = ${x - yy}`); carry = 0; }
    else { s.push(`${COLS[3 - p]}: ${x} ${MINUS} ${y}${carry ? ` ${MINUS} 1 (Übertrag)` : ''} geht nicht. ${x + 10} ${MINUS} ${yy} = ${x + 10 - yy}, Übertrag 1`); carry = 1; }
  }
  return s;
}
function gSadd(t) {
  for (;;) {
    const n = t === 3 ? 3 : 2;
    const nums = Array.from({ length: n }, (_, i) => (i ? R(100, 4999) : R(1000, 6999)));
    const sum = nums.reduce((a, b) => a + b, 0);
    if (sum > 9999) continue;
    const carries = (() => { let c = 0, k = 0; for (let p = 0; p < 4; p++) { const s = nums.reduce((a, x) => a + Math.floor(x / 10 ** p) % 10, 0) + c; c = Math.floor(s / 10); if (c) k++; } return k; })();
    if (carries < (t === 1 ? 1 : 2)) continue;
    const parts = t >= 2 ? ['Ergebnis:', F(sum), 'Quersumme:', F(qsum(sum))] : ['Ergebnis:', F(sum)];
    return { kind: 'fill', prompt: t >= 2 ? 'Addiere schriftlich. Bilde dann die Quersumme des Ergebnisses.' : 'Addiere schriftlich. Rechne von rechts nach links, Stelle für Stelle.', fig: colTable(nums.map(v => ({ v })), '+'), parts,
      hint: 'Fang bei den Einern an. Wird eine Stelle 10 oder mehr, schreibst du nur die Einerziffer und trägst den Rest als Übertrag in die nächste Spalte.',
      steps: [...addSteps(nums), `Ergebnis: <b>${f(sum)}</b>`, ...(t >= 2 ? [`Quersumme: ${digitsOf(sum).join(' + ')} = <b>${qsum(sum)}</b>`] : [])] };
  }
}
function gSsub(t) {
  for (;;) {
    let a, b;
    if (t === 3 && R(0, 1)) { a = pick([MAX, R(2, 9) * 1000, R(2, 9) * 1000 + R(0, 9) * 10]); b = R(1001, a - 100); }
    else { a = R(3000, 9999); b = R(500, a - 200); }
    const d = a - b;
    let borrows = 0, c = 0; for (let p = 0; p < 4; p++) { const x = Math.floor(a / 10 ** p) % 10, y = (Math.floor(b / 10 ** p) % 10) + c; c = x < y ? 1 : 0; borrows += c; }
    if (borrows < (t === 1 ? 1 : 2)) continue;
    const W = a >= MAX ? 5 : 4;
    const parts = t >= 2 ? ['Ergebnis:', F(d), 'Quersumme:', F(qsum(d))] : ['Ergebnis:', F(d)];
    const steps = a >= MAX ? [`${f(a)} ${MINUS} ${f(b)}: Von ${f(b)} bis ${f(a)} ergänzen geht gut: ${f(b)} + ${f(d)} = ${f(a)}.`, `Ergebnis: <b>${f(d)}</b>`] : [...subSteps(a, b), `Ergebnis: <b>${f(d)}</b>`];
    if (t >= 2) steps.push(`Quersumme: ${digitsOf(d).join(' + ')} = <b>${qsum(d)}</b>`);
    return { kind: 'fill', prompt: t >= 2 ? 'Subtrahiere schriftlich. Bilde dann die Quersumme des Ergebnisses.' : 'Subtrahiere schriftlich. Rechne von rechts nach links.', fig: colTable([{ v: a }, { v: b }], MINUS, { w: W }), parts,
      hint: 'Fang bei den Einern an. Ist die obere Ziffer zu klein, rechnest du mit 10 mehr und denkst an den Übertrag für die nächste Stelle.', steps };
  }
}
const ERR = ['Ziffern falsch addiert', 'Übertrag fehlt', 'falscher Übertrag', 'nicht stellengerecht aufgeschrieben'];
function carryList(nums) { const out = [0, 0, 0, 0]; let c = 0; for (let p = 0; p < 4; p++) { const s = nums.reduce((a, x) => a + Math.floor(x / 10 ** p) % 10, 0) + c; c = Math.floor(s / 10); if (p < 3) out[2 - p] = c; } return out; }
function gSfehler(t) {
  for (;;) {
    const type = R(0, 3);
    let a = R(1000, 7999), b = type === 3 ? R(101, 899) : R(1000, 8999 - a);
    if (b < 101) continue;
    const ok = a + b;
    let shown, carry, bShow = b;
    const correctCarry = carryList([a, b]);   // Index 0 = über den T, 1 = über den H, 2 = über den Z
    if (type === 3) {
      if (b % 10 === 0) continue;
      shown = a + b * 10; if (shown > 9999) continue;
      bShow = b * 10;                          // so steht es (verrutscht) in der Tafel
      carry = carryList([a, b * 10]);
    } else {
      const digits = String(ok).padStart(4, '0').split('').map(Number);
      if (ok > 9999) continue;
      const cols = [0, 1, 2, 3].filter(i => (type === 1 ? (i < 3 && correctCarry[i]) : type === 2 ? (i < 3 && !correctCarry[i]) : true));
      if (!cols.length) continue;
      const i = pick(cols);
      carry = correctCarry.slice();
      if (type === 0) { const off = pick([2, 3, -2, 3]); digits[i] = (digits[i] + off + 10) % 10; }
      if (type === 1) { digits[i] = (digits[i] + 9) % 10; carry[i] = 0; }
      if (type === 2) { digits[i] = (digits[i] + 1) % 10; carry[i] = 1; }
      if (digits[0] === 0) continue;
      shown = Number(digits.join(''));
      if (shown === ok || shown === a + 10 * b) continue;
    }
    return { kind: 'choice', prompt: 'Was hat Flo falsch gemacht?', fig: colTable([{ v: a }, { v: bShow }], '+', { carry: [...carry, ''], res: shown }), opts: ERR.slice(), ans: type,
      hint: 'Rechne die Aufgabe selbst Spalte für Spalte nach. Wo weicht Flo ab? Stimmt dort der Übertrag? Stehen die Zahlen richtig untereinander?',
      steps: [`Richtig gerechnet: ${f(a)} + ${f(b)} = ${f(ok)}.`, type === 3 ? `Die ${f(b)} ist eine Stelle zu weit nach links gerutscht: Einer müssen unter Einer.` : type === 1 ? 'In einer Spalte hat Flo den Übertrag nicht dazugezählt.' : type === 2 ? 'Flo hat einen Übertrag dazugezählt, wo gar keiner war.' : 'In einer Spalte stimmt die Summe der Ziffern nicht.', `Der Fehler: <b>${ERR[type]}</b>`] };
  }
}
function gSklecks(t) {
  for (;;) {
    const add = t === 1 ? true : R(0, 1) === 1;
    let a, b, c;
    if (add) { a = R(1000, 6999); b = R(1000, 9999 - a); c = a + b; } else { a = R(3000, 9999); b = R(1000, a - 1000); c = a - b; }
    if (c < 1000 || c > 9999) continue;
    const rows = [a, b, c].map(n => String(n).split('').map(Number));
    const nHide = t === 1 ? 2 : t === 2 ? 3 : 4;
    // höchstens ein Klecks pro Spalte, nie in der obersten Zahl: dann ist jede Ziffer eindeutig
    const colsPick = shuf([0, 1, 2, 3]).slice(0, nHide).sort();
    const hide = colsPick.map(ci => [pick([1, 2]), ci]);
    const parts = []; const hidden = new Map();
    hide.forEach(([r, ci]) => hidden.set(r + ':' + ci, parts.push(F(rows[r][ci], '', { w: 1 })) - 1));
    // Felder in Lesereihenfolge (Zeile für Zeile, von links)
    const order = [...hidden.entries()].sort((x, y) => { const [r1, c1] = x[0].split(':').map(Number), [r2, c2] = y[0].split(':').map(Number); return r1 - r2 || c1 - c2; });
    const sortedParts = order.map(([key]) => { const [r, ci] = key.split(':').map(Number); return F(rows[r][ci], '', { w: 1 }); });
    const idx = new Map(order.map(([key], i) => [key, i]));
    const tableRows = rows.map((ds, r) => [{ txt: r === 1 ? (add ? '+' : MINUS) : '' }, ...ds.map((d, ci) => (idx.has(r + ':' + ci) ? { f: idx.get(r + ':' + ci) } : { txt: String(d) }))]);
    return { kind: 'fill', prompt: 'Klecksaufgabe: Welche Ziffern liegen unter den Klecksen? Tipp sie in die Kästchen.', table: { head: ['', 'T', 'H', 'Z', 'E'], rows: tableRows, cls: 'col' }, parts: sortedParts,
      hint: 'Fang bei den Einern an und rechne Spalte für Spalte. Denk an den Übertrag aus der Spalte rechts daneben.',
      steps: [`Die ganze Rechnung: ${f(a)} ${add ? '+' : MINUS} ${f(b)} = ${f(c)}`, 'Fehlende Ziffern: ' + order.map(([key]) => { const [r, ci] = key.split(':').map(Number); return `<b>${rows[r][ci]}</b>`; }).join(', ')] };
  }
}
function gSbereich(t) {
  for (;;) {
    const lo = pick([5000, 6000, 7000, 8000, 9000].filter(x => x >= (t === 1 ? 5000 : 6000))), hi = lo + 1000;
    const a = R(1000, lo - 1500);
    const good = R(lo - a + 1, hi - a - 1);
    const bad = shuf([lo - a - R(1, 400), hi - a + R(1, 400), lo - a - R(500, 900), hi - a + R(500, 900), lo - a, hi - a]).filter(x => x > 0 && x !== good);
    const opts3 = [...new Set(bad)].slice(0, 3);
    if (opts3.length < 3) continue;
    const nums = shuf([good, ...opts3]);
    return { kind: 'choice', prompt: `Mit welcher Zahl liegt die Summe <b>zwischen ${f(lo)} und ${f(hi)}</b>?`, fig: `<div class="eq"><span>${f(a)} + ▢</span></div>`, opts: nums.map(f), ans: nums.indexOf(good),
      hint: `Überschlage: Wie viel fehlt von ${f(a)} bis ${f(lo)}, und wie viel bis ${f(hi)}? Die Zahl muss dazwischen liegen.`,
      steps: [`Bis ${f(lo)} fehlen ${f(lo - a)}, bis ${f(hi)} fehlen ${f(hi - a)}.`, `${f(a)} + ${f(good)} = <b>${f(a + good)}</b>. Das liegt dazwischen.`] };
  }
}
function slip(x) {
  for (let k = 0; k < 20; k++) {
    const kind = R(0, 2); let w;
    if (kind === 0) w = x.c + pick([1, -1]) * 10 ** R(1, 3);
    else if (kind === 1) w = x.add ? x.a + x.b * 10 : x.a - Math.floor(x.b / 10);
    else { const d = digitsOf(x.c), i = R(0, d.length - 2); if (d[i] === d[i + 1]) continue; [d[i], d[i + 1]] = [d[i + 1], d[i]]; w = Number(d.join('')); }
    if (w > 0 && w <= MAX && w !== x.c && String(w).length >= 3) return w;
  }
  return x.c + 100;
}
function gSpaul(t) {
  const n = t === 3 ? 5 : 4, nWrong = t === 3 ? 2 : 1;
  for (;;) {
    const calcs = Array.from({ length: n }, () => { for (;;) { const add = R(0, 1) === 1, a = R(1000, 8999), b = t === 1 ? R(1, 9) * 100 + R(0, 9) * 10 : R(100, 3999); const c = add ? a + b : a - b; if (c > 0 && c <= MAX) return { a, b, add, c }; } });
    const wrong = shuf([...Array(n).keys()]).slice(0, nWrong);
    const shown = calcs.map((x, i) => (wrong.includes(i) ? slip(x) : x.c));
    const tokens = calcs.map((x, i) => `${f(x.a)} ${x.add ? '+' : MINUS} ${f(x.b)} = ${f(shown[i])}`);
    if (new Set(tokens).size < n) continue;
    return { kind: 'mark', lines: true, prompt: `<b>Paul der Patzer-Pinguin</b> hat schnell gerechnet. ${nWrong === 1 ? 'Eine Rechnung ist falsch. Tippe sie an.' : 'Zwei Rechnungen sind falsch. Tippe beide an.'}`, tokens, ans: wrong.slice().sort((a, b) => a - b),
      hint: 'Erst überschlagen: Passt die Größe des Ergebnisses? Dann die Einer prüfen und Stelle für Stelle nachrechnen.',
      steps: [...wrong.slice().sort((a, b) => a - b).map(i => `Falsch: ${tokens[i]}. Richtig: <b>${f(calcs[i].c)}</b>.`), 'Ein Kontroll-Blick hätte Paul gerettet.'] };
  }
}

/* =====================================================================
   7) Körper (orange S. 8–9)
   ===================================================================== */
export const BODY = {
  wuerfel: { n: 'Würfel', art: 'der', fl: 6, ek: 8, ka: 12, formen: '6 Quadrate' },
  quader: { n: 'Quader', art: 'der', fl: 6, ek: 8, ka: 12, formen: '6 Rechtecke' },
  prisma: { n: 'Prisma', art: 'das', fl: 5, ek: 6, ka: 9, formen: '2 Dreiecke und 3 Rechtecke' },
  pyramide: { n: 'Pyramide', art: 'die', fl: 5, ek: 5, ka: 8, formen: '1 Quadrat und 4 Dreiecke' },
  kegel: { n: 'Kegel', art: 'der', fl: 2, ek: null, ka: 1, formen: '1 Kreis und eine gewölbte Fläche' },
  zylinder: { n: 'Zylinder', art: 'der', fl: 3, ek: 0, ka: 2, formen: '2 Kreise und eine gewölbte Fläche' },
  kugel: { n: 'Kugel', art: 'die', fl: 1, ek: 0, ka: 0, formen: 'nur eine gewölbte Fläche' },
};
const BKEYS = Object.keys(BODY);
const GEN_ = { wuerfel: 'eines Würfels', quader: 'eines Quaders', prisma: 'eines Prismas', pyramide: 'einer Pyramide', kegel: 'eines Kegels', zylinder: 'eines Zylinders' };
const Art = k => BODY[k].art[0].toUpperCase() + BODY[k].art.slice(1);
const COLORS = ['#e8833a', '#4fae4f', '#3f9bd6', '#d9534f', '#9b6bd6', '#d6b32f', '#2fa8a0'];
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
const P = pts => pts.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
const ST = 'stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"';
const DASH = 'stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4" fill="none"';
function svgWrap(w, h, inner, label) { return `<svg class="kb" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" role="img" aria-label="${label}">${inner}</svg>`; }
export function bodySVG(k, col) {
  const c1 = col, c2 = shade(col, 0.78), c3 = shade(col, 1.18);
  const x0 = 20, y0 = 150;
  if (k === 'wuerfel' || k === 'quader') {
    const w = k === 'wuerfel' ? 80 : 120, h = k === 'wuerfel' ? 80 : 62, d = k === 'wuerfel' ? 80 : 56, dx = d * 0.55, dy = -d * 0.42, top = y0 - h + dy - 12;
    const A = [x0, y0], B = [x0 + w, y0], C = [x0 + w, y0 - h], D = [x0, y0 - h];
    const o = p => [p[0] + dx, p[1] + dy];
    const s = `<polygon points="${P([D, o(D), o(C), C])}" fill="${c3}" ${ST}/><polygon points="${P([B, C, o(C), o(B)])}" fill="${c2}" ${ST}/><polygon points="${P([A, B, C, D])}" fill="${c1}" ${ST}/>`
      + `<line x1="${P([o(A)]).split(',')[0]}" y1="${P([o(A)]).split(',')[1]}" x2="${A[0]}" y2="${A[1]}" ${DASH}/><line x1="${P([o(A)]).split(',')[0]}" y1="${P([o(A)]).split(',')[1]}" x2="${P([o(B)]).split(',')[0]}" y2="${P([o(B)]).split(',')[1]}" ${DASH}/><line x1="${P([o(A)]).split(',')[0]}" y1="${P([o(A)]).split(',')[1]}" x2="${P([o(D)]).split(',')[0]}" y2="${P([o(D)]).split(',')[1]}" ${DASH}/>`;
    return svgWrap(x0 + w + dx + 20, y0 - top + 12, `<g transform="translate(0,${Math.round(-top)})">${s}</g>`, BODY[k].n);
  }
  if (k === 'prisma') {
    const w = 90, h = 78, dx = 62, dy = -40, top = y0 - h + dy - 12;
    const A = [x0, y0], B = [x0 + w, y0], T = [x0 + w / 2, y0 - h];
    const o = p => [p[0] + dx, p[1] + dy];
    const s = `<polygon points="${P([A, T, o(T), o(A)])}" fill="${c3}" ${ST}/><polygon points="${P([T, B, o(B), o(T)])}" fill="${c2}" ${ST}/><polygon points="${P([A, B, T])}" fill="${c1}" ${ST}/><line x1="${o(A)[0]}" y1="${o(A)[1]}" x2="${o(B)[0]}" y2="${o(B)[1]}" ${DASH}/>`;
    return svgWrap(x0 + w + dx + 20, y0 - top + 12, `<g transform="translate(0,${Math.round(-top)})">${s}</g>`, BODY[k].n);
  }
  if (k === 'pyramide') {
    const w = 110, dx = 50, dy = -34, h = 120, top = y0 + dy / 2 - h - 12;
    const A = [x0, y0], B = [x0 + w, y0], C = [x0 + w + dx, y0 + dy], D = [x0 + dx, y0 + dy], S = [x0 + (w + dx) / 2, y0 + dy / 2 - h];
    const s = `<polygon points="${P([B, C, S])}" fill="${c2}" ${ST}/><polygon points="${P([A, B, S])}" fill="${c1}" ${ST}/><line x1="${A[0]}" y1="${A[1]}" x2="${D[0]}" y2="${D[1]}" ${DASH}/><line x1="${D[0]}" y1="${D[1]}" x2="${C[0]}" y2="${C[1]}" ${DASH}/><line x1="${D[0]}" y1="${D[1]}" x2="${S[0]}" y2="${S[1]}" ${DASH}/>`;
    return svgWrap(x0 + w + dx + 20, y0 - top + 12, `<g transform="translate(0,${Math.round(-top)})">${s}</g>`, BODY[k].n);
  }
  if (k === 'kegel') {
    const rx = 60, ry = 18, cx = x0 + rx, h = 130, top = y0 - h - 12;
    const s = `<path d="M${cx - rx} ${y0} L${cx} ${y0 - h} L${cx + rx} ${y0} A${rx} ${ry} 0 0 1 ${cx - rx} ${y0} Z" fill="${c1}" ${ST}/><path d="M${cx - rx} ${y0} A${rx} ${ry} 0 0 1 ${cx + rx} ${y0}" ${DASH}/>`;
    return svgWrap(2 * rx + 2 * x0, y0 + ry - top + 12, `<g transform="translate(0,${Math.round(-top)})">${s}</g>`, BODY[k].n);
  }
  if (k === 'zylinder') {
    const rx = 52, ry = 16, cx = x0 + rx, h = 110, yt = y0 - h, top = yt - ry - 12;
    const s = `<path d="M${cx - rx} ${yt} L${cx - rx} ${y0} A${rx} ${ry} 0 0 0 ${cx + rx} ${y0} L${cx + rx} ${yt} Z" fill="${c2}" ${ST}/><ellipse cx="${cx}" cy="${yt}" rx="${rx}" ry="${ry}" fill="${c3}" ${ST}/><path d="M${cx - rx} ${y0} A${rx} ${ry} 0 0 1 ${cx + rx} ${y0}" ${DASH}/>`;
    return svgWrap(2 * rx + 2 * x0, y0 + ry - top + 12, `<g transform="translate(0,${Math.round(-top)})">${s}</g>`, BODY[k].n);
  }
  // Kugel
  const r = 66, cx = x0 + r, cy = 12 + r;
  const s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c1}" ${ST}/><path d="M${cx - r} ${cy} A${r} ${r * 0.28} 0 0 0 ${cx + r} ${cy}" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M${cx - r} ${cy} A${r} ${r * 0.28} 0 0 1 ${cx + r} ${cy}" ${DASH}/><ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.4}" rx="${r * 0.18}" ry="${r * 0.1}" fill="${c3}" opacity=".8"/>`;
  return svgWrap(2 * r + 2 * x0, 2 * r + 24, s, BODY[k].n);
}
const kfig = (k, col) => `<div class="kfig">${bodySVG(k, col || pick(COLORS))}</div>`;

function gKname(t) {
  const k = pick(BKEYS);
  const others = shuf(BKEYS.filter(x => x !== k)).slice(0, t === 3 ? 5 : 3);
  const opts = shuf([k, ...others]);
  return { kind: 'choice', prompt: 'Wie heißt dieser Körper?', fig: kfig(k), opts: opts.map(x => BODY[x].n), ans: opts.indexOf(k),
    hint: 'Schau auf die Flächen: Sind sie eckig oder rund? Gibt es eine Spitze? Wie viele Flächen siehst du, und welche Form haben sie?',
    steps: [`Der Körper hat ${BODY[k].formen}.`, `Das ist ${BODY[k].art} <b>${BODY[k].n}</b>.`] };
}
function gKzahl(t) {
  const pool = t === 1 ? ['wuerfel', 'quader', 'pyramide', 'zylinder'] : t === 2 ? ['prisma', 'pyramide', 'quader', 'kegel', 'zylinder'] : ['prisma', 'pyramide', 'kegel', 'kugel', 'zylinder'];
  const k = pick(pool), B = BODY[k];
  const parts = [`${Art(k)} ${B.n} hat`, F(B.fl, 'Flächen'), ...(B.ek == null ? [] : [F(B.ek, 'Ecken')]), F(B.ka, 'Kanten')];
  const steps = [`Flächen: ${B.formen} = <b>${B.fl}</b>.`];
  if (B.ek != null) steps.push(B.ek ? `Ecken (Punkte, an denen Kanten zusammentreffen): <b>${B.ek}</b>.` : 'Ecken: keine, also <b>0</b>.');
  steps.push(B.ka ? `Kanten (Linien, an denen zwei Flächen zusammenstoßen): <b>${B.ka}</b>.` : 'Kanten: keine, also <b>0</b>.');
  return { kind: 'fill', prompt: `Zähle Flächen${B.ek == null ? '' : ', Ecken'} und Kanten.`, text: B.ek == null ? 'Die Spitze des Kegels zählt hier nicht als Ecke.' : '', fig: kfig(k), parts,
    hint: 'Die gestrichelten Linien sind Kanten auf der Rückseite, die zählen mit! Zähl die Ecken oben und unten getrennt.', steps };
}
const CLUES = {
  wuerfel: ['Er hat sechs quadratische Flächen.', 'Alle seine Flächen sind gleich große Quadrate.'],
  quader: ['Er hat sechs rechteckige Flächen, die nicht alle Quadrate sind.', 'Er sieht aus wie ein Schuhkarton.'],
  prisma: ['Er hat zwei dreieckige und drei rechteckige Flächen.'],
  pyramide: ['Er hat genauso viele Ecken wie Flächen.', 'Vier dreieckige Flächen treffen sich in einer Spitze, unten ist ein Quadrat.'],
  kegel: ['Er hat nur eine Kante.', 'Er hat eine Spitze und eine kreisrunde Fläche.'],
  zylinder: ['Zwei seiner drei Flächen sind Kreise.', 'Er hat zwei Kanten und keine Ecken.'],
  kugel: ['Er hat keine Ecken und keine Kanten.', 'Er rollt in jede Richtung.'],
};
const CNUM = k => { const B = BODY[k]; return `Er hat ${B.fl} ${B.fl === 1 ? "Fläche" : "Flächen"}${B.ek != null ? `, ${B.ek} Ecken` : ''} und ${B.ka} ${B.ka === 1 ? 'Kante' : 'Kanten'}.`; };
function gKraetsel(t) {
  const pool = t === 3 ? ['prisma', 'pyramide', 'quader', 'zylinder'] : BKEYS;
  const k = pick(pool);
  const clue = t === 3 ? CNUM(k) : pick(CLUES[k]);
  const opts = shuf([k, ...shuf(BKEYS.filter(x => x !== k && !(t === 3 && (x === 'wuerfel' || x === 'quader') && (k === 'wuerfel' || k === 'quader')))).slice(0, 3)]);
  return { kind: 'choice', prompt: 'Welcher Körper ist es?', text: `<b>${clue}</b>`, opts: opts.map(x => BODY[x].n), ans: opts.indexOf(k),
    hint: 'Stell dir jeden Körper vor und prüf ihn mit dem Rätsel: Flächen, Ecken, Kanten, Spitze?',
    steps: [`${Art(k)} ${BODY[k].n} hat ${BODY[k].formen}${BODY[k].ek != null ? `, ${BODY[k].ek} Ecken` : ''} und ${BODY[k].ka} ${BODY[k].ka === 1 ? 'Kante' : 'Kanten'}.`, `Lösung: <b>${BODY[k].n}</b>`] };
}
// Aussagen zum Ankreuzen: nur aus wenigen festen Satzmustern, damit der Prüfer sie nachrechnen kann
const WORD = { fl: ['Fläche', 'Flächen'], ek: ['Ecke', 'Ecken'], ka: ['Kante', 'Kanten'] };
const NUMW = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
function statement() {
  const kinds = ['n', 'n', 'gleich', 'mehr', 'keine'];
  for (;;) {
    const kind = pick(kinds), p = pick(['fl', 'ek', 'ka']);
    const a = pick(BKEYS), b = pick(BKEYS.filter(x => x !== a));
    if (BODY[a][p] == null || BODY[b][p] == null) continue;
    if (kind === 'n') { const truth = R(0, 1) === 1; const n = truth ? BODY[a][p] : BODY[a][p] + pick([-2, -1, 1, 2]); if (n < 1 || n > 12) continue; return { s: `${Art(a)} ${BODY[a].n} hat ${n} ${WORD[p][n === 1 ? 0 : 1]}.`, ok: n === BODY[a][p] }; }
    if (kind === 'gleich') return { s: `${Art(a)} ${BODY[a].n} und ${BODY[b].art} ${BODY[b].n} haben gleich viele ${WORD[p][1]}.`, ok: BODY[a][p] === BODY[b][p] };
    if (kind === 'mehr') { if (BODY[a][p] === BODY[b][p]) continue; return { s: `${Art(a)} ${BODY[a].n} hat mehr ${WORD[p][1]} als ${BODY[b].art === 'der' ? 'der' : BODY[b].art} ${BODY[b].n}.`, ok: BODY[a][p] > BODY[b][p] }; }
    return { s: `${Art(a)} ${BODY[a].n} hat keine ${WORD[p][1]}.`, ok: BODY[a][p] === 0 };
  }
}
function gKstimmt(t) {
  const n = t === 1 ? 4 : t === 2 ? 5 : 6;
  for (;;) {
    const st = []; const seen = new Set();
    while (st.length < n) { const s = statement(); if (!seen.has(s.s)) { seen.add(s.s); st.push(s); } }
    const ans = st.map((s, i) => (s.ok ? i : -1)).filter(i => i >= 0);
    if (!ans.length || ans.length === n) continue;
    return { kind: 'mark', lines: true, prompt: 'Was stimmt? Tippe <b>alle</b> richtigen Aussagen an.', tokens: st.map(s => s.s), ans,
      hint: 'Prüf jede Aussage einzeln. Stell dir den Körper vor und zähle nach.',
      steps: [`Richtig: ${ans.map(i => st[i].s).join(' ')}`, `Falsch: ${st.filter(s => !s.ok).map(s => s.s).join(' ')}`] };
  }
}
const THINGS = {
  wuerfel: ['Spielwürfel', 'Zuckerwürfel', 'Zauberwürfel'],
  quader: ['Schuhkarton', 'Ziegelstein', 'Buch', 'Milchtüte'],
  prisma: ['Dreieckszelt', 'Dachgiebel eines Vogelhauses'],
  pyramide: ['Pyramide in Ägypten', 'Dach eines Turms mit quadratischem Grundriss'],
  kegel: ['Partyhütchen', 'Eiswaffel', 'Leitkegel auf der Straße'],
  zylinder: ['Konservendose', 'Klopapierrolle', 'Kerze'],
  kugel: ['Fußball', 'Murmel', 'Orange'],
};
function gKalltag(t) {
  const ks = shuf(BKEYS).slice(0, 4);
  const left = ks.map(k => pick(THINGS[k]));
  const right = shuf(ks.slice());
  return { kind: 'match', prompt: 'Welche Form hat der Gegenstand? Tippe erst den Gegenstand an, dann den Körper.', left, right: right.map(k => BODY[k].n), pairs: ks.map(k => right.indexOf(k)),
    hint: 'Stell dir den Gegenstand in der Hand vor: Rollt er? Hat er eine Spitze? Sind die Flächen eckig?',
    steps: [ks.map((k, i) => `${left[i]}: <b>${BODY[k].n}</b>`).join(' · ')] };
}
function gKform(t) {
  const k = pick(t === 1 ? ['wuerfel', 'quader', 'zylinder', 'kugel'] : BKEYS);
  const opts = shuf([k, ...shuf(BKEYS.filter(x => x !== k)).slice(0, 3)]);
  const byPic = t >= 2 && R(0, 1);
  return { kind: 'choice', prompt: byPic ? 'Welche Flächen hat dieser Körper?' : `Welche Flächen hat ${BODY[k].art === 'die' ? 'eine' : BODY[k].art === 'das' ? 'ein' : 'ein'} <b>${BODY[k].n}</b>?`, fig: byPic ? kfig(k) : '', opts: opts.map(x => BODY[x].formen), ans: opts.indexOf(k),
    hint: 'Denk dir den Körper aus Pappe und klapp ihn auf: Welche Formen liegen dann vor dir?',
    steps: [`${Art(k)} ${BODY[k].n} hat <b>${BODY[k].formen}</b>.`] };
}

/* =====================================================================
   8) Körpernetze (orange S. 8–9)
   ===================================================================== */
// Alle Sechslinge (Hexominos) erzeugen und mit dem Abrollen eines Würfels prüfen, welche Würfelnetze sind.
const norm = cells => { const mr = Math.min(...cells.map(c => c[0])), mc = Math.min(...cells.map(c => c[1])); return cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const keyOf = cells => norm(cells).map(c => c.join(':')).join('|');
const SYMS = [([r, c]) => [r, c], ([r, c]) => [c, -r], ([r, c]) => [-r, -c], ([r, c]) => [-c, r], ([r, c]) => [r, -c], ([r, c]) => [-c, -r], ([r, c]) => [-r, c], ([r, c]) => [c, r]];
const canon = cells => SYMS.map(s => keyOf(cells.map(s))).sort()[0];
function allHexominoes() {
  let cur = new Map([[keyOf([[0, 0]]), [[0, 0]]]]);
  for (let n = 2; n <= 6; n++) {
    const nx = new Map();
    for (const cells of cur.values()) for (const [r, c] of cells) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cell = [r + dr, c + dc]; if (cells.some(x => x[0] === cell[0] && x[1] === cell[1])) continue;
      const nc = norm([...cells, cell]); const k = canon(nc); if (!nx.has(k)) nx.set(k, nc);
    }
    cur = nx;
  }
  return [...cur.values()];
}
// Abrollen: Rollt der Würfel auf das Nachbarfeld, wandert die Fläche aus dieser Richtung nach unten.
const ROLL = { '-1,0': s => ({ D: s.N, N: s.U, U: s.S, S: s.D, E: s.E, W: s.W }), '1,0': s => ({ D: s.S, S: s.U, U: s.N, N: s.D, E: s.E, W: s.W }), '0,1': s => ({ D: s.E, E: s.U, U: s.W, W: s.D, N: s.N, S: s.S }), '0,-1': s => ({ D: s.W, W: s.U, U: s.E, E: s.D, N: s.N, S: s.S }) };
export function foldFaces(cells) {
  const faces = new Map(), start = cells[0], todo = [[start, { D: 'D', U: 'U', N: 'N', S: 'S', E: 'E', W: 'W' }]];
  faces.set(start.join(':'), 'D');
  while (todo.length) {
    const [[r, c], s] = todo.pop();
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nb = [r + dr, c + dc], k = nb.join(':');
      if (faces.has(k) || !cells.some(x => x[0] === nb[0] && x[1] === nb[1])) continue;
      const ns = ROLL[dr + ',' + dc](s); faces.set(k, ns.D); todo.push([nb, ns]);
    }
  }
  return faces;
}
const OPP = { D: 'U', U: 'D', N: 'S', S: 'N', E: 'W', W: 'E' };
const isCubeNet = cells => new Set(foldFaces(cells).values()).size === 6;
const HEX = allHexominoes();
const CUBE_NETS = HEX.filter(isCubeNet), NON_NETS = HEX.filter(c => !isCubeNet(c));
const orient = cells => norm(cells.map(pick(SYMS)));

const SZ = 30;
function gridSVG(cells, opts = {}) {
  const rows = Math.max(...cells.map(c => c[0])) + 1, cols = Math.max(...cells.map(c => c[1])) + 1;
  const col = opts.col || '#e8833a';
  const inner = cells.map(([r, c], i) => `<rect class="nf" x="${c * SZ + 3}" y="${r * SZ + 3}" width="${SZ}" height="${SZ}" fill="${opts.hl === i ? '#ffffff' : col}" ${opts.hl === i ? 'stroke-dasharray="6 4"' : ''} ${ST}/>${opts.lab ? `<text class="nl" x="${c * SZ + 3 + SZ / 2}" y="${r * SZ + 3 + SZ / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#111">${opts.lab[i]}</text>` : ''}`).join('');
  return `<svg class="net" width="${cols * SZ + 6}" viewBox="0 0 ${cols * SZ + 6} ${rows * SZ + 6}" role="img" aria-label="Netz aus ${cells.length} Quadraten">${inner}</svg>`;
}
// Netze der übrigen Körper. Jede Fläche ist ein eigenes Element: rect, polygon (Dreieck), circle, path.sector
const rectF = (x, y, w, h, col) => `<rect class="nf" x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" ${ST}/>`;
const triF = (pts, col) => `<polygon class="nf" points="${P(pts)}" fill="${col}" ${ST}/>`;
const circF = (cx, cy, r, col) => `<circle class="nf" cx="${Math.round(cx * 10) / 10}" cy="${Math.round(cy * 10) / 10}" r="${Math.round(r * 10) / 10}" fill="${col}" ${ST}/>`;
function netFaces(k, col) {
  const c2 = shade(col, 1.18);
  if (k === 'wuerfel') { const cells = orient(pick(CUBE_NETS)); return cells.map(([r, c]) => rectF(c * SZ + 3, r * SZ + 3, SZ, SZ, col)); }
  if (k === 'quader') {
    const L = 54, W = 26, H = 38; const o = 3;
    return [rectF(o + W, o, L, W, c2), rectF(o, o + W, W, H, col), rectF(o + W, o + W, L, H, col), rectF(o + W + L, o + W, W, H, col), rectF(o + W, o + W + H, L, W, c2), rectF(o + W, o + 2 * W + H, L, H, col)];
  }
  if (k === 'prisma') {
    const a = 38, L = 62, o = 3, th = a * Math.sqrt(3) / 2, y = o + th;
    return [rectF(o, y, a, L, col), rectF(o + a, y, a, L, c2), rectF(o + 2 * a, y, a, L, col), triF([[o + a, y], [o + 2 * a, y], [o + 1.5 * a, y - th]], c2), triF([[o + a, y + L], [o + 2 * a, y + L], [o + 1.5 * a, y + L + th]], c2)];
  }
  if (k === 'pyramide') {
    const a = 46, ht = 44, o = 3, x = o + ht, y = o + ht;
    return [rectF(x, y, a, a, c2), triF([[x, y], [x + a, y], [x + a / 2, y - ht]], col), triF([[x, y + a], [x + a, y + a], [x + a / 2, y + a + ht]], col), triF([[x, y], [x, y + a], [x - ht, y + a / 2]], col), triF([[x + a, y], [x + a, y + a], [x + a + ht, y + a / 2]], col)];
  }
  if (k === 'zylinder') {
    const r = 18, Wd = Math.round(2 * Math.PI * r), H = 54, o = 3, x = o, y = o + 2 * r, cx = o + 30;
    return [rectF(x, y, Wd, H, col), circF(cx, y - r, r, c2), circF(cx, y + H + r, r, c2)];
  }
  // Kegel: Kreisausschnitt + Grundkreis
  const s = 70, r = 20, th = 2 * Math.PI * r / s, cx = 3 + s, cy = 3;
  const a1 = Math.PI / 2 - th / 2, a2 = Math.PI / 2 + th / 2;
  const p1 = [cx + s * Math.cos(a1), cy + s * Math.sin(a1)], p2 = [cx + s * Math.cos(a2), cy + s * Math.sin(a2)];
  const sector = `<path class="nf sector" d="M${cx} ${cy} L${P([p1])} A${s} ${s} 0 0 1 ${P([p2])} Z" fill="${col}" ${ST}/>`;
  return [sector, circF(cx, cy + s + r, r, c2)];
}
function facesSVG(faces, label) {
  // Größe aus den Zahlen der Elemente schätzen (alle Netze liegen ab 0/0)
  const nums = faces.join(' ').match(/(?:x|cx|y|cy|points|d)="[^"]+"/g) || [];
  let mx = 0, my = 0;
  for (const f of faces) {
    let m;
    if ((m = f.match(/<rect[^>]*x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/))) { mx = Math.max(mx, +m[1] + +m[3]); my = Math.max(my, +m[2] + +m[4]); }
    if ((m = f.match(/<circle[^>]*cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/))) { mx = Math.max(mx, +m[1] + +m[3]); my = Math.max(my, +m[2] + +m[3]); }
    if ((m = f.match(/points="([^"]+)"/))) for (const pt of m[1].split(' ')) { const [x, y] = pt.split(',').map(Number); mx = Math.max(mx, x); my = Math.max(my, y); }
    if ((m = f.match(/ d="([^"]+)"/))) for (const v of m[1].matchAll(/([\d.]+)[ ,]([\d.]+)/g)) { mx = Math.max(mx, +v[1]); my = Math.max(my, +v[2]); }
  }
  void nums;
  return `<svg class="net" width="${Math.ceil(mx + 4)}" viewBox="0 0 ${Math.ceil(mx + 4)} ${Math.ceil(my + 4)}" role="img" aria-label="${label}">${faces.join('')}</svg>`;
}
const NETBODIES = ['wuerfel', 'quader', 'prisma', 'pyramide', 'kegel', 'zylinder'];
const netSVG = (k, col) => facesSVG(netFaces(k, col || pick(COLORS)), 'Körpernetz');
function gNkoerper(t) {
  if (R(0, 5) === 0) {
    const opts = shuf(['kugel', ...shuf(NETBODIES).slice(0, 3)]);
    return { kind: 'choice', prompt: 'Zu welchem Körper gibt es <b>kein</b> Netz?', opts: opts.map(x => BODY[x].n), ans: opts.indexOf('kugel'),
      hint: 'Ein Netz entsteht, wenn man einen Körper aus Pappe aufschneidet und flach hinlegt. Welcher Körper lässt sich nicht flach ausbreiten?',
      steps: ['Die Kugel hat nur eine gewölbte Fläche ohne Kanten. Man kann sie nicht flach aufklappen.', 'Lösung: <b>Kugel</b>'] };
  }
  const k = pick(t === 1 ? ['wuerfel', 'quader', 'zylinder', 'pyramide'] : NETBODIES);
  const opts = shuf([k, ...shuf(NETBODIES.filter(x => x !== k)).slice(0, 3)]);
  return { kind: 'choice', prompt: 'Welcher Körper entsteht aus diesem Netz?', fig: `<div class="kfig">${netSVG(k)}</div>`, opts: opts.map(x => BODY[x].n), ans: opts.indexOf(k),
    hint: 'Zähl die Flächen im Netz und schau dir ihre Formen an: Quadrate, Rechtecke, Dreiecke, Kreise?',
    steps: [`Im Netz liegen ${BODY[k].formen.replace('eine gewölbte Fläche', 'ein gebogenes Stück')}.`, `Das ist das Netz ${GEN_[k].replace(/ (\S+)$/, ' <b>$1</b>')}.`] };
}
const SHAPES = ['Quadrat', 'Rechteck', 'Dreieck', 'Kreis'];
function gNfehlt(t) {
  const k = pick(t === 1 ? ['wuerfel', 'quader', 'zylinder'] : NETBODIES);
  const faces = netFaces(k, pick(COLORS));
  let drop;
  if (k === 'prisma') drop = R(0, 4); else if (k === 'pyramide') drop = R(1, 4); else if (k === 'kegel') drop = 1; else if (k === 'zylinder') drop = R(1, 2); else drop = R(0, 5);
  const shape = { wuerfel: 'Quadrat', quader: 'Rechteck', pyramide: 'Dreieck', kegel: 'Kreis', zylinder: 'Kreis', prisma: drop >= 3 ? 'Dreieck' : 'Rechteck' }[k];
  // Würfel: nur Lücken, die das Netz zusammenhängend lassen
  let kept = faces.filter((_, i) => i !== drop);
  if (k === 'wuerfel') {
    for (let tries = 0; tries < 20; tries++) {
      const cells = faces.map(s => { const m = s.match(/x="([\d.]+)" y="([\d.]+)"/); return [(+m[2] - 3) / SZ, (+m[1] - 3) / SZ]; });
      const rest = cells.filter((_, i) => i !== drop);
      const seen = new Set([rest[0].join()]), st = [rest[0]];
      while (st.length) { const [r, c] = st.pop(); for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [r + dr, c + dc]; if (!seen.has(n.join()) && rest.some(x => x[0] === n[0] && x[1] === n[1])) { seen.add(n.join()); st.push(n); } } }
      if (seen.size === 5) break;
      drop = (drop + 1) % 6;
    }
    kept = faces.filter((_, i) => i !== drop);
  }
  const svg = facesSVG(kept, 'Netz mit einer fehlenden Fläche');
  if (t === 3) {
    return { kind: 'choice', prompt: 'Hier fehlt eine Fläche. <b>Welche Form</b> muss die fehlende Fläche haben?', fig: `<div class="kfig">${svg}</div>`, opts: SHAPES.filter(x => !(shape === 'Quadrat' && x === 'Rechteck') && !(shape === 'Rechteck' && x === 'Quadrat')), ans: SHAPES.filter(x => !(shape === 'Quadrat' && x === 'Rechteck') && !(shape === 'Rechteck' && x === 'Quadrat')).indexOf(shape),
      hint: 'Erst herausfinden, welcher Körper es werden soll. Dann überlegen, welche Fläche ihm noch fehlt.',
      steps: [`Es wird ${BODY[k].art === 'die' ? 'eine' : 'ein'} ${BODY[k].n} (${BODY[k].formen}).`, `Es fehlt ein <b>${shape}</b>.`] };
  }
  const opts = shuf([k, ...shuf(NETBODIES.filter(x => x !== k)).slice(0, 3)]);
  return { kind: 'choice', prompt: 'Hier fehlt eine Fläche. Welcher Körper entsteht, wenn man sie ergänzt?', fig: `<div class="kfig">${svg}</div>`, opts: opts.map(x => BODY[x].n), ans: opts.indexOf(k),
    hint: 'Denk dir die fehlende Fläche dazu. Welche Formen liegen dann im Netz, und wie viele?',
    steps: [`Mit der fehlenden Fläche hat das Netz ${BODY[k].formen.replace('eine gewölbte Fläche', 'ein gebogenes Stück')}.`, `Es entsteht ${BODY[k].art === 'die' ? 'eine' : 'ein'} <b>${BODY[k].n}</b>.`] };
}
function gNwuerfel(t) {
  const n = t === 1 ? 4 : 5;
  for (;;) {
    const nGood = t === 1 ? 2 : R(1, 3);
    const good = shuf(CUBE_NETS).slice(0, nGood), bad = shuf(NON_NETS.filter(c => t > 1 || Math.max(...c.map(x => Math.max(x[0], x[1]))) < 5)).slice(0, n - nGood);
    const all = shuf([...good.map(c => [c, true]), ...bad.map(c => [c, false])]);
    const col = pick(COLORS);
    const tokens = all.map(([c]) => gridSVG(orient(c), { col }));
    if (new Set(tokens).size < n) continue;
    const ans = all.map(([, ok], i) => (ok ? i : -1)).filter(i => i >= 0);
    return { kind: 'mark', prompt: `Welche Netze ergeben einen <b>Würfel</b>? Tippe alle an.`, tokens, ans,
      hint: 'Falte in Gedanken: Ein Quadrat ist der Boden, die anderen klappst du hoch. Überlappen sich zwei Flächen, oder bleibt eine Seite offen? Dann ist es kein Würfelnetz.',
      steps: [`${ans.length === 1 ? 'Nur ein Netz ergibt' : ans.length + ' Netze ergeben'} einen Würfel. Sie sind jetzt grün markiert.`, 'Bei den anderen liegen beim Falten zwei Flächen aufeinander, und eine Seite bleibt offen.'] };
  }
}
function gNzuord(t) {
  const ks = shuf(t === 1 ? ['wuerfel', 'zylinder', 'pyramide', 'kegel'] : NETBODIES).slice(0, 4);
  const right = shuf(ks.slice());
  const col = pick(COLORS);
  return { kind: 'match', prompt: 'Welches Netz gehört zu welchem Körper? Tippe erst den Körper an, dann sein Netz.', left: ks.map(k => BODY[k].n), right: right.map(k => netSVG(k, col)), pairs: ks.map(k => right.indexOf(k)),
    hint: 'Schau auf die Formen im Netz: Dreiecke gehören zu Pyramide oder Prisma, Kreise zu Kegel oder Zylinder.',
    steps: [ks.map(k => `${BODY[k].n}: ${BODY[k].formen.replace('eine gewölbte Fläche', 'ein gebogenes Stück')}`).join(' · ')], ansText: ks.map(k => `${BODY[k].n}: ${BODY[k].formen}`).join(' · ') };
}
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
function gNgegen(t) {
  const cells = orient(pick(CUBE_NETS));
  const faces = foldFaces(cells);
  const lab = shuf(LETTERS.slice());
  const i = R(0, 5);
  const face = faces.get(cells[i].join(':'));
  const j = cells.findIndex(c => faces.get(c.join(':')) === OPP[face]);
  const opts = LETTERS.filter(l => l !== lab[i]);
  return { kind: 'choice', prompt: `Falte das Würfelnetz in Gedanken. Welche Fläche liegt <b>gegenüber</b> von <b>${lab[i]}</b>?`, fig: `<div class="kfig">${gridSVG(cells, { lab, hl: i, col: pick(COLORS) })}</div>`, opts, ans: opts.indexOf(lab[j]),
    hint: 'Zwei Flächen, die im Netz direkt nebeneinander liegen, sind nie gegenüber. In einer geraden Reihe aus drei Quadraten liegen die beiden äußeren gegenüber.',
    steps: [`Beim Falten landet ${lab[j]} auf der anderen Seite von ${lab[i]}.`, `Gegenüber von ${lab[i]} liegt <b>${lab[j]}</b>.`] };
}
function gNauge(t) {
  const cells = orient(pick(CUBE_NETS));
  const faces = foldFaces(cells);
  const val = { D: 1, U: 6, N: 2, S: 5, E: 3, W: 4 };
  // zufällige Zuordnung, aber gegenüber immer Summe 7
  const pairs = shuf([['D', 'U'], ['N', 'S'], ['E', 'W']]); const nums = shuf([[1, 6], [2, 5], [3, 4]]).map(p => shuf(p));
  pairs.forEach((p, i) => { val[p[0]] = nums[i][0]; val[p[1]] = nums[i][1]; });
  const lab = cells.map(c => val[faces.get(c.join(':'))]);
  const q = R(0, 5), ans = lab[q];
  const shownLab = lab.map((v, i) => (i === q ? '?' : String(v)));
  const oppIdx = cells.findIndex(c => faces.get(c.join(':')) === OPP[faces.get(cells[q].join(':'))]);
  return { kind: 'fill', prompt: 'Auf einem Spielwürfel ergeben gegenüberliegende Augenzahlen zusammen immer <b>7</b>. Welche Zahl gehört auf das Feld mit dem Fragezeichen?', fig: `<div class="kfig">${gridSVG(cells, { lab: shownLab, hl: q, col: pick(COLORS) })}</div>`, parts: ['?', '=', F(ans)],
    hint: 'Finde erst die Fläche, die beim Falten gegenüber vom Fragezeichen liegt. Dann rechnest du 7 minus diese Zahl.',
    steps: [`Gegenüber vom Fragezeichen liegt die ${lab[oppIdx]}.`, `7 ${MINUS} ${lab[oppIdx]} = <b>${ans}</b>`] };
}

/* ---------- Paket ---------- */
const GEN = { slesen: gSlesen, smark: gSmark, smitte: gSmitte, sfolge: gSfolge, svn: gSvn, snz: gSnz, snaeher: gSnaeher, ssprung: gSsprung, skette: gSkette, stab: gStab, scmp: gScmp, sord: gSord, spass: gSpass, snext: gSnext, srat: gSrat, rkopf: gRkopf, rgesch: gRgesch, rweg: gRweg, rbegriff: gRbegriff, rbegwahl: gRbegwahl, rpaeck: gRpaeck, rregel: gRregel, sadd: gSadd, ssub: gSsub, sfehler: gSfehler, sklecks: gSklecks, sbereich: gSbereich, spaul: gSpaul, kname: gKname, kzahl: gKzahl, kraetsel: gKraetsel, kstimmt: gKstimmt, kalltag: gKalltag, kform: gKform, nkoerper: gNkoerper, nfehlt: gNfehlt, nwuerfel: gNwuerfel, nzuord: gNzuord, ngegen: gNgegen, nauge: gNauge };
const GN = { slesen: 'Zahlenstrahl: Fähnchen ablesen', smark: 'Zahlenstrahl: Zahl markieren', smitte: 'Zahl in der Mitte', sfolge: 'Zahlenfolgen', svn: 'Vorgänger und Nachfolger', snz: 'Nachbarzehner, -hunderter, -tausender', snaeher: 'Welcher Nachbar liegt näher?', ssprung: 'Sprünge zum Nachbarn', skette: 'Vor und zurück in Sprüngen', stab: 'Nachbarzahlen-Tabelle', scmp: 'Vergleichen: <, =, >', sord: 'Ordnen', spass: 'Welche Zahlen passen?', snext: 'Passende Zahl finden', srat: 'Zahlenrätsel', rkopf: 'Kopfrechnen bis 10 000', rgesch: 'Geschickt rechnen', rweg: 'Der richtige Rechenweg', rbegriff: 'Rätsel mit Fachbegriffen', rbegwahl: 'Fachbegriffe erkennen', rpaeck: 'Päckchen rechnen', rregel: 'Päckchen beschreiben', sadd: 'Schriftlich addieren', ssub: 'Schriftlich subtrahieren', sfehler: 'Fehler finden (schriftlich)', sklecks: 'Klecksaufgaben', sbereich: 'Summe im Zielbereich', spaul: 'Pauls Patzer finden', kname: 'Körper erkennen', kzahl: 'Flächen, Ecken, Kanten', kraetsel: 'Körper-Rätsel', kstimmt: 'Was stimmt?', kalltag: 'Körper im Alltag', kform: 'Flächen der Körper', nkoerper: 'Netz und Körper', nfehlt: 'Fehlende Fläche', nwuerfel: 'Würfelnetze erkennen', nzuord: 'Netze zuordnen', ngegen: 'Gegenüberliegende Flächen', nauge: 'Augenzahlen am Würfelnetz' };

export function make(g, sys, tier, key, seed) {
  if (seed == null) seed = newSeed();
  setSeed(seed);
  if (!GEN[g]) throw new Error('Unbekannter Generator ' + g);
  const task = GEN[g](Math.max(1, Math.min(3, tier || 1)), key);
  if (!task.text) delete task.text;
  if (!task.fig) delete task.fig;
  task.g = g; task.sys = sys; task.skill = g + ':' + sys; task.tier = tier;
  task.tenHint = 'Zähl die Stellen nochmal genau: Tausender, Hunderter, Zehner, Einer.';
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
  if (t.kind === 'match') return t.left.map((l, i) => l + ' – ' + t.right[t.pairs[i]]).join('; ');
  if (t.kind === 'fill') return t.parts.filter(isF).map(fieldText).join(' · ');
  return '';
}

const L = (name, story, mix, knobel) => ({ name, story, mix, knobel: !!knobel, sub: knobel ? 'Knobelstufe' : 'Stufe 1–2: Grundlagen und Training' });
export const PACK = {
  id: 'mathe-strahl-koerper',
  subject: 'mathe',
  title: 'Die Schlucht der Steinwächter',
  short: 'Zahlenstrahl und Körper',
  sub: 'Zahlenstrahl und Nachbarzahlen bis 10 000 · Vergleichen · Zahlenrätsel · Rechnen bis 10 000 · Körper und Körpernetze',
  villain: 'Dornen-Wirrwarr',
  prolog: 'Hinter dem Zahlengrat öffnet sich eine Schlucht. Über den Abgrund spannt sich ein Seilsteg mit Kerben bis 10 000, und unten stehen uralte Steinwächter: Würfel, Kegel, Pyramiden, aus Fels gehauen. Der Dornen-Wirrwarr hat sie umschlungen und ihre Zahlen verdreht. Die Eule landet auf einem Kegel. „{hero}, Freitag ist die Prüfung. Wir gehen den Steg entlang und wecken die Wächter. Einen nach dem anderen.“',
  make, answerText,
  skillName: k => GN[k.split(':')[0]] || k,
  care: [['srat', 'raetsel', 2], ['spaul', 'schrift', 2], ['sfehler', 'schrift', 2], ['kstimmt', 'koerper', 2], ['rweg', 'kopf', 2]],
  quick: [['scmp', 'vergl'], ['snz', 'nachbar'], ['rkopf', 'kopf'], ['kname', 'koerper'], ['svn', 'nachbar']],
  sections: [
    { id: 'strahl', topic: 'Zahlenstrahl', name: 'Der Seilsteg', sub: 'Zahlenstrahl bis 10 000, Mitte, Zahlenfolgen (AH blau S. 24–25)', col: '#2fa8c8', attack: 'Sprungkralle', gear: 'Kerbenseil',
      story: 'Über die Schlucht führt ein Seilsteg. In jedes Brett ist ein Strich geritzt, wie auf einem Zahlenstrahl. Wer die Schritte falsch zählt, tritt ins Leere.',
      lv: [
        L('Brett für Brett', 'Die Eule: „Erst die Schrittweite. Von einer Zahl zur nächsten, geteilt durch die Striche dazwischen. Dann springen.“', [['slesen', 'strahl', 1, 2], ['smark', 'strahl', 1, 2], ['smitte', 'strahl', 1, 1], ['sfolge', 'strahl', 1, 1], ['slesen', 'strahl', 2, 1], ['smark', 'strahl', 2, 1]]),
        L('Knobel: Der schwankende Steg', 'Mitten über dem Abgrund sind kaum noch Zahlen zu sehen. Und die Folgen springen hin und her.', [['slesen', 'strahl', 3, 2], ['smark', 'strahl', 3, 2], ['smitte', 'strahl', 3, 1], ['sfolge', 'strahl', 3, 1]], 1),
      ] },
    { id: 'nachbar', topic: 'Nachbarzahlen', name: 'Die Nachbarsteine', sub: 'Vorgänger, Nachfolger, Nachbarzehner, -hunderter, -tausender (S. 26, 28–30)', col: '#d98b2b', attack: 'Steinsprung', gear: 'Moos-Kompass',
      story: 'Am Ende des Stegs liegen Trittsteine. Jeder Stein hat Nachbarn: direkt daneben, beim nächsten Zehner, Hunderter, Tausender. Nur wer sie kennt, findet den Weg nach unten.',
      lv: [
        L('Links und rechts', 'Vorgänger: 1 weniger. Nachfolger: 1 mehr. Nachbarhunderter: die vollen Hunderter davor und danach.', [['svn', 'nachbar', 1, 2], ['snz', 'nachbar', 1, 2], ['ssprung', 'nachbar', 1, 1], ['snaeher', 'nachbar', 1, 1], ['stab', 'nachbar', 1, 1], ['skette', 'nachbar', 1, 1]]),
        L('Knobel: Steine voller Neunen', 'Hier liegen Steine wie 6 099 und 3 999. Ein falscher Schritt, und alles kippt.', [['svn', 'nachbar', 3, 2], ['snz', 'nachbar', 3, 1], ['snaeher', 'nachbar', 3, 2], ['skette', 'nachbar', 3, 1], ['stab', 'nachbar', 2, 1], ['ssprung', 'nachbar', 3, 1]], 1),
      ] },
    { id: 'vergl', topic: 'Vergleichen und Ordnen', name: 'Die Waage der Wächter', sub: 'Vergleichen, Ordnen, passende Zahlen (S. 27)', col: '#c0602a', attack: 'Waagenschlag', gear: 'Steinwaage',
      story: 'Zwei Steinwächter streiten, wer größer ist. Zwischen ihnen hängt eine uralte Waage. Sie neigt sich nur, wenn du richtig entscheidest.',
      lv: [
        L('Wer ist größer?', 'Gleich viele Stellen? Dann von links vergleichen, Ziffer für Ziffer.', [['scmp', 'vergl', 1, 2], ['sord', 'vergl', 1, 1], ['spass', 'vergl', 1, 1], ['snext', 'vergl', 1, 1], ['scmp', 'vergl', 2, 1], ['sord', 'vergl', 2, 1], ['spass', 'vergl', 2, 1]]),
        L('Knobel: Die Zwillingswächter', 'Diese Zahlen sehen sich zum Verwechseln ähnlich. Und manche Wächter sprechen in Rätseln.', [['scmp', 'vergl', 3, 2], ['sord', 'vergl', 3, 1], ['spass', 'vergl', 3, 2], ['snext', 'vergl', 3, 2]], 1),
      ] },
    { id: 'raetsel', topic: 'Zahlenrätsel', name: 'Die Rätselwand', sub: 'Zahlenrätsel mit Vorgänger, Nachfolger, Schritten und Nachbarzahlen (S. 26, 30)', col: '#9b6bd6', attack: 'Rätselklinge', gear: 'Rätselrune',
      story: 'Eine Felswand voller Inschriften versperrt den Weg. Jede Inschrift beschreibt eine Zahl. Wer die Zahl nennt, schiebt einen Stein zur Seite.',
      lv: [
        L('Die ersten Inschriften', 'Die Eule: „Vorsicht bei Umkehr-Rätseln! Ist der Nachfolger 5 000, dann ist die Zahl 4 999, nicht 5 001.“', [['srat', 'raetsel', 1, 4], ['srat', 'raetsel', 2, 2], ['svn', 'nachbar', 2, 1]]),
        L('Knobel: Die tiefe Inschrift', 'Ganz unten an der Wand: Rätsel mit zwei und drei Hinweisen. Lies jeden Satz genau.', [['srat', 'raetsel', 3, 4], ['srat', 'raetsel', 2, 2]], 1),
      ] },
    { id: 'kopf', topic: 'Rechnen bis 10 000', name: 'Der Wasserfall der Zahlen', sub: 'Über den Tausender und Hunderter, geschickt rechnen, Fachbegriffe, Päckchen (S. 31–32, 34)', col: '#4fae4f', attack: 'Wasserwirbel', gear: 'Tropfenstein',
      story: 'Ein Wasserfall stürzt in die Schlucht. In jedem Tropfen steckt eine Rechnung. Wer schnell und sauber rechnet, läuft trockenen Fußes hindurch.',
      lv: [
        L('Durch den Sprühnebel', 'Erst bis zum vollen Tausender, dann den Rest. Und bei 990: erst 1 000, dann 10 zurück.', [['rkopf', 'kopf', 1, 2], ['rgesch', 'kopf', 1, 1], ['rbegriff', 'kopf', 1, 1], ['rbegwahl', 'kopf', 1, 1], ['rpaeck', 'kopf', 1, 1], ['rkopf', 'kopf', 2, 1], ['rweg', 'kopf', 1, 1]]),
        L('Knobel: Hinter dem Wasserfall', 'Lange Rechnungen auf deinem eigenen Weg. Paul hat außerdem Rechenwege vertauscht.', [['rkopf', 'kopf', 3, 2], ['rgesch', 'kopf', 3, 1], ['rweg', 'kopf', 3, 1], ['rbegriff', 'kopf', 3, 1], ['rregel', 'kopf', 3, 1], ['rpaeck', 'kopf', 3, 1]], 1),
      ] },
    { id: 'schrift', topic: 'Schriftlich rechnen', name: 'Die Steintafeln', sub: 'Schriftlich addieren und subtrahieren, Quersumme, Fehler, Klecksaufgaben (S. 33–34)', col: '#d6b32f', attack: 'Meißelhieb', gear: 'Steinmeißel',
      story: 'Am Grund der Schlucht liegen Steintafeln mit eingemeißelten Rechnungen. Flo hat schon daran gearbeitet, aber nicht alles stimmt. Und manche Ziffern sind unter Moos verschwunden.',
      lv: [
        L('Spalte für Spalte', 'Einer unter Einer, Zehner unter Zehner. Von rechts anfangen. Den Übertrag nicht vergessen.', [['sadd', 'schrift', 1, 2], ['ssub', 'schrift', 1, 2], ['sfehler', 'schrift', 1, 1], ['sklecks', 'schrift', 1, 1], ['sbereich', 'schrift', 1, 1], ['spaul', 'schrift', 1, 1]]),
        L('Knobel: Die bemooste Tafel', 'Mehr Kleckse, Quersummen als Kontrolle und 10 000 minus … Bleib ruhig und rechne Spalte für Spalte.', [['sadd', 'schrift', 3, 1], ['ssub', 'schrift', 3, 2], ['sklecks', 'schrift', 3, 2], ['sfehler', 'schrift', 2, 1], ['spaul', 'schrift', 3, 1]], 1),
      ] },
    { id: 'koerper', topic: 'Körper', name: 'Die Steinwächter', sub: 'Würfel, Quader, Prisma, Pyramide, Kegel, Zylinder, Kugel: Flächen, Ecken, Kanten (AH orange S. 8–9)', col: '#e8833a', attack: 'Wächterweckruf', gear: 'Wächterauge',
      story: 'Sieben Steinwächter stehen im Kreis. Jeder hat eine andere Form. Der Wirrwarr hat ihnen die Namen gestohlen. Wer einen Wächter richtig erkennt, weckt ihn auf.',
      lv: [
        L('Wer bist du?', 'Ecken sind Punkte, Kanten sind Linien, Flächen sind die Seiten. Und die gestrichelten Kanten hinten zählen mit.', [['kname', 'koerper', 1, 2], ['kzahl', 'koerper', 1, 2], ['kraetsel', 'koerper', 1, 1], ['kalltag', 'koerper', 1, 1], ['kform', 'koerper', 1, 1], ['kstimmt', 'koerper', 1, 1]]),
        L('Knobel: Der Rat der Wächter', 'Die Wächter sprechen nur noch in Zahlen: Flächen, Ecken, Kanten. Und nicht jede Aussage stimmt.', [['kzahl', 'koerper', 3, 2], ['kraetsel', 'koerper', 3, 2], ['kstimmt', 'koerper', 3, 2], ['kform', 'koerper', 3, 1], ['kname', 'koerper', 3, 1]], 1),
      ] },
    { id: 'netze', topic: 'Körpernetze', name: 'Die Faltkammer', sub: 'Körpernetze, Würfelnetze, fehlende Flächen (AH orange S. 8–9)', col: '#36b0a0', attack: 'Faltkralle', gear: 'Faltrune',
      story: 'In einer Höhle liegen die Steinwächter aufgeklappt am Boden, als flache Netze. Faltest du sie richtig zusammen, stehen sie wieder auf.',
      lv: [
        L('Aufgeklappt', 'Zähl die Flächen im Netz und schau auf ihre Formen. Dann weißt du, welcher Wächter es war.', [['nkoerper', 'netze', 1, 2], ['nzuord', 'netze', 1, 1], ['nfehlt', 'netze', 1, 1], ['nwuerfel', 'netze', 1, 2], ['nkoerper', 'netze', 2, 1]]),
        L('Knobel: Die Würfelkammer', 'Würfelnetze in Gedanken falten: Welche Seite liegt gegenüber? Und welche Augenzahl gehört wohin?', [['nwuerfel', 'netze', 3, 2], ['nfehlt', 'netze', 3, 1], ['ngegen', 'netze', 3, 2], ['nauge', 'netze', 3, 2], ['nzuord', 'netze', 3, 1]], 1),
      ] },
  ],
  boss: { name: 'Dornen-Wirrwarr', minutes: 25,
    intro: 'Mitten in der Schlucht reißt der Boden auf. Ranken schlingen sich um die Steinwächter, dazwischen ein gelbes Auge. „Ich verdrehe deine Nachbarn und klappe deine Würfel falsch auf, {hero}. Mal sehen, ob du es merkst.“',
    tasks: [['slesen', 'strahl', 2], ['smitte', 'strahl', 2], ['stab', 'nachbar', 2], ['snz', 'nachbar', 2], ['scmp', 'vergl', 2], ['spass', 'vergl', 2], ['srat', 'raetsel', 2], ['rkopf', 'kopf', 2], ['rbegriff', 'kopf', 2], ['sadd', 'schrift', 2], ['ssub', 'schrift', 1], ['sklecks', 'schrift', 2], ['kzahl', 'koerper', 2], ['kraetsel', 'koerper', 2], ['nkoerper', 'netze', 2], ['nwuerfel', 'netze', 2]] },
  sheet: () => {
    const rule = (t, b) => `<section class="pn"><h3>${t}</h3>${b}</section>`;
    const bodies = ['wuerfel', 'quader', 'prisma', 'pyramide', 'kegel', 'zylinder', 'kugel'];
    return [
      rule('Zahlenstrahl', '<p>Erst die <b>Schrittweite</b>: Abstand zwischen zwei beschrifteten Strichen geteilt durch die Anzahl der Schritte dazwischen. Von 7 000 bis 7 100 in 10 Schritten: ein Strich = 10.</p><p><b>Mitte</b> zwischen 2 130 und 6 130: Abstand 4 000, die Hälfte 2 000, also 2 130 + 2 000 = 4 130.</p>'),
      rule('Nachbarzahlen', '<p>V = Vorgänger (1 weniger), N = Nachfolger (1 mehr): 2 659 &lt; 2 660 &lt; 2 661</p><p>NZ, NH, NT = Nachbarzehner, -hunderter, -tausender von 4 283: 4 280 | 4 290 · 4 200 | 4 300 · 4 000 | 5 000</p><p>Näher dran? 2 345 liegt näher an 2 000 als an 3 000.</p>'),
      rule('Umkehr-Rätsel (Achtung!)', '<p>„Der <b>Nachfolger</b> der Zahl ist 5 000.“ → Die Zahl ist <b>4 999</b>.<br>„Der <b>Vorgänger</b> der Zahl ist 2 369.“ → Die Zahl ist <b>2 370</b>.<br>„Ein Nachbartausender heißt 5 000. Er ist um 350 <b>größer</b> als die Zahl.“ → Die Zahl ist <b>kleiner</b>: 4 650.</p>'),
      rule('Vergleichen', '<p>Mehr Stellen = größer. Gleich viele Stellen: von links Ziffer für Ziffer. 7 085 &gt; 7 058.</p><p>2 500 &lt; ▢ &lt; 2 600: Es passen 2 501 bis 2 599. Die Grenzen gehören nicht dazu.</p>'),
      rule('Rechnen bis 10 000', '<p>Über den Tausender: 1 300 + 900 = 1 300 + 700 + 200 = 2 200.<br>Geschickt: 3 845 + 990 = 3 845 + 1 000 − 10 = 4 835. 6 430 − 199 = 6 430 − 200 + 1.</p><p><b>Summand + Summand = Summe</b> · <b>Minuend − Subtrahend = Differenz</b></p>'),
      rule('Schriftlich rechnen', '<ol class="steps"><li>Stellengerecht untereinander: Einer unter Einer.</li><li>Von rechts anfangen.</li><li>Übertrag klein in die nächste Spalte, dann mitrechnen.</li><li>Kontrolle: Überschlag oder Quersumme (3 478: 3 + 4 + 7 + 8 = 22).</li></ol>'),
      rule('Körper', `<div class="kgrid">${bodies.map(k => `<div>${bodySVG(k, COLORS[bodies.indexOf(k)])}<p><b>${BODY[k].n}</b><br>${BODY[k].fl} ${BODY[k].fl === 1 ? "Fläche" : "Flächen"}${BODY[k].ek != null ? ` · ${BODY[k].ek} Ecken` : ' · 1 Spitze'} · ${BODY[k].ka} ${BODY[k].ka === 1 ? 'Kante' : 'Kanten'}</p></div>`).join('')}</div><p>Ecke = Punkt · Kante = Linie, wo zwei Flächen zusammenstoßen · Fläche = Seite</p>`),
      rule('Körpernetze', `<p>Ein Netz ist der aufgeklappte Körper. Würfel: 6 Quadrate (11 verschiedene Netze). Quader: 6 Rechtecke. Prisma: 2 Dreiecke + 3 Rechtecke. Pyramide: 1 Quadrat + 4 Dreiecke. Zylinder: 2 Kreise + 1 Rechteck. Kegel: 1 Kreis + 1 Kreisausschnitt. Die Kugel hat <b>kein</b> Netz.</p><div class="kgrid">${['wuerfel', 'quader', 'prisma', 'pyramide', 'zylinder', 'kegel'].map((k, i) => `<div>${facesSVG(netFaces(k, COLORS[i]), 'Netz ' + BODY[k].n)}<p>${BODY[k].n}</p></div>`).join('')}</div><p>In einer geraden Reihe aus drei Quadraten liegen die äußeren beim Falten gegenüber.</p>`),
    ].join('');
  },
};
export default PACK;
