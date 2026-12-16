// Unabhängiges Nachrechnen für das Paket „Die Schlucht der Steinwächter“ (Zahlen bis 10 000, Körper, Netze).
// Gelesen wird nur, was das Kind sieht (Frage, Tabelle, Grafik, Kärtchen); dann wird mit eigenem Code neu gerechnet.
// Körperwissen und Würfel-Falten sind hier bewusst anders umgesetzt als im Generator.
import { strip } from '../lib/quantity.mjs';

const txt = h => strip(String(h ?? '')).replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const N = s => Number(String(s).replace(/[\s  ]/g, '').replace(/−/g, '-'));
const NUMS = /\d+(?:[   ]\d{3})*/g;
const numsIn = s => (txt(s).match(NUMS) || []).map(N);
const fieldsOf = t => (t.kind === 'steps' ? t.stages.flatMap(s => s.parts) : t.parts || []).filter(p => p && typeof p === 'object');
const strs = t => (t.parts || []).filter(p => typeof p === 'string');
const UNIT = { Nachbarzehner: 10, Nachbarhunderter: 100, Nachbartausender: 1000 };
const unitIn = s => { for (const [k, v] of Object.entries(UNIT)) if (txt(s).includes(k)) return v; return null; };

/* ---------- Körperwissen (eigene Tabelle) ---------- */
const K = {
  Würfel: { F: 6, E: 8, K: 12, faces: { Quadrat: 6 } },
  Quader: { F: 6, E: 8, K: 12, faces: { Rechteck: 6 } },
  Prisma: { F: 5, E: 6, K: 9, faces: { Dreieck: 2, Rechteck: 3 } },
  Pyramide: { F: 5, E: 5, K: 8, faces: { Quadrat: 1, Dreieck: 4 } },
  Kegel: { F: 2, E: null, K: 1, faces: { Kreis: 1, gewölbt: 1 } },
  Zylinder: { F: 3, E: 0, K: 2, faces: { Kreis: 2, gewölbt: 1 } },
  Kugel: { F: 1, E: 0, K: 0, faces: { gewölbt: 1 } },
};
const NAMES = Object.keys(K);
const nameIn = s => NAMES.filter(n => new RegExp(`\\b${n}\\b`).test(txt(s)));
const PROP = { Fläche: 'F', Flächen: 'F', Ecke: 'E', Ecken: 'E', Kante: 'K', Kanten: 'K' };
const ZAHLW = { keine: 0, eine: 1, zwei: 2, drei: 3, vier: 4, 'fünf': 5, sechs: 6 };
function statementTrue(s) {
  let m;
  if ((m = s.match(/^(?:Der|Die|Das) (\S+) hat (\d+) (Fläche|Flächen|Ecke|Ecken|Kante|Kanten)\.$/))) { const v = K[m[1]][PROP[m[3]]]; if (v == null) throw new Error('unklare Aussage: ' + s); return v === +m[2]; }
  if ((m = s.match(/^(?:Der|Die|Das) (\S+) und (?:der|die|das) (\S+) haben gleich viele (Flächen|Ecken|Kanten)\.$/))) { const a = K[m[1]][PROP[m[3]]], b = K[m[2]][PROP[m[3]]]; if (a == null || b == null) throw new Error('unklare Aussage: ' + s); return a === b; }
  if ((m = s.match(/^(?:Der|Die|Das) (\S+) hat mehr (Flächen|Ecken|Kanten) als (?:der|die|das) (\S+)\.$/))) { const a = K[m[1]][PROP[m[2]]], b = K[m[3]][PROP[m[2]]]; if (a == null || b == null) throw new Error('unklare Aussage: ' + s); return a > b; }
  if ((m = s.match(/^(?:Der|Die|Das) (\S+) hat keine (Flächen|Ecken|Kanten)\.$/))) { const a = K[m[1]][PROP[m[2]]]; if (a == null) throw new Error('unklare Aussage: ' + s); return a === 0; }
  throw new Error('Aussage nicht lesbar: ' + s);
}
// Rätsel-Hinweise in Worten → Körper (eigene Zuordnung)
const CLUE_BODY = [
  [/sechs quadratische Flächen|gleich große Quadrate/, 'Würfel'], [/rechteckige Flächen, die nicht alle Quadrate|Schuhkarton/, 'Quader'],
  [/zwei dreieckige und drei rechteckige/, 'Prisma'], [/genauso viele Ecken wie Flächen|Vier dreieckige Flächen treffen sich/, 'Pyramide'],
  [/nur eine Kante|eine Spitze und eine kreisrunde/, 'Kegel'], [/Zwei seiner drei Flächen sind Kreise|zwei Kanten und keine Ecken/, 'Zylinder'],
  [/keine Ecken und keine Kanten|rollt in jede Richtung/, 'Kugel'],
];
function clueBody(s) {
  const m = s.match(/Er hat (\d+) Fläch(?:e|en)(?:, (\d+) Ecken)? und (\d+) Kanten?\./);
  if (m) { const hit = NAMES.filter(n => K[n].F === +m[1] && K[n].K === +m[3] && (m[2] == null || K[n].E === +m[2])); return hit; }
  return CLUE_BODY.filter(([re]) => re.test(s)).map(([, b]) => b);
}
const THING = { Spielwürfel: 'Würfel', Zuckerwürfel: 'Würfel', Zauberwürfel: 'Würfel', Schuhkarton: 'Quader', Ziegelstein: 'Quader', Buch: 'Quader', Milchtüte: 'Quader', Dreieckszelt: 'Prisma', 'Dachgiebel eines Vogelhauses': 'Prisma', 'Pyramide in Ägypten': 'Pyramide', 'Dach eines Turms mit quadratischem Grundriss': 'Pyramide', Partyhütchen: 'Kegel', Eiswaffel: 'Kegel', 'Leitkegel auf der Straße': 'Kegel', Konservendose: 'Zylinder', Klopapierrolle: 'Zylinder', Kerze: 'Zylinder', Fußball: 'Kugel', Murmel: 'Kugel', Orange: 'Kugel' };
const FORMEN = { '6 Quadrate': 'Würfel', '6 Rechtecke': 'Quader', '2 Dreiecke und 3 Rechtecke': 'Prisma', '1 Quadrat und 4 Dreiecke': 'Pyramide', '1 Kreis und eine gewölbte Fläche': 'Kegel', '2 Kreise und eine gewölbte Fläche': 'Zylinder', 'nur eine gewölbte Fläche': 'Kugel' };

/* ---------- Grafiken lesen ---------- */
function readLineSVG(svg) {
  const labs = [...svg.matchAll(/<text class="lab" x="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map(m => ({ x: +m[1], v: N(m[2]) }));
  const cur = svg.match(/<path class="cur" d="M([\d.]+) 66/);
  const [a, b] = labs; const per = (b.v - a.v) / (b.x - a.x);
  return { at: x => a.v + (x - a.x) * per, x: cur && +cur[1] };
}
// Körperbild: Form-Signatur aus den Elementen
function bodyFromSVG(svg) {
  const polys = [...svg.matchAll(/<polygon points="([^"]+)"/g)].map(m => m[1].trim().split(' ').length);
  if (/<circle /.test(svg)) return 'Kugel';
  if (/<ellipse [^>]*rx="52"/.test(svg) || (/<ellipse /.test(svg) && !/<circle /.test(svg) && /L[\d.]+ [\d.]+ A/.test(svg))) return 'Zylinder';
  if (/<path d="M[\d.]+ [\d.]+ L[\d.]+ [\d.]+ L/.test(svg) && !polys.length) return 'Kegel';
  if (polys.length === 2 && polys.every(n => n === 3)) return 'Pyramide';
  if (polys.length === 3 && polys.filter(n => n === 3).length === 1) return 'Prisma';
  if (polys.length === 3 && polys.every(n => n === 4)) {
    const front = [...svg.matchAll(/<polygon points="([^"]+)"/g)][2][1].split(' ').map(p => p.split(',').map(Number));
    const w = Math.abs(front[1][0] - front[0][0]), h = Math.abs(front[0][1] - front[3][1]);
    return Math.abs(w - h) < 0.5 ? 'Würfel' : 'Quader';
  }
  return '?';
}
// Netz: Flächen zählen und Körper bestimmen (fehlt eine Fläche, wird ergänzt)
function netShapes(svg) {
  const rects = [...svg.matchAll(/<rect class="nf" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4] }));
  return {
    sq: rects.filter(r => Math.abs(r.w - r.h) < 0.01).length, re: rects.filter(r => Math.abs(r.w - r.h) >= 0.01).length,
    tri: [...svg.matchAll(/<polygon class="nf" points="([^"]+)"/g)].filter(m => m[1].trim().split(' ').length === 3).length,
    circ: (svg.match(/<circle class="nf"/g) || []).length, sector: (svg.match(/class="nf sector"/g) || []).length, rects,
  };
}
function netBody(svg, missing) {
  const s = netShapes(svg);
  const sig = `${s.sq}q${s.re}r${s.tri}d${s.circ}k${s.sector}s`;
  const FULL = { '6q0r0d0k0s': 'Würfel', '0q6r0d0k0s': 'Quader', '0q3r2d0k0s': 'Prisma', '1q0r4d0k0s': 'Pyramide', '0q1r0d2k0s': 'Zylinder', '0q0r0d1k1s': 'Kegel' };
  if (!missing) return FULL[sig] ? [FULL[sig]] : [];
  // eine Fläche fehlt: alle Körper, die durch eine einzige zusätzliche Fläche vollständig würden
  const out = [];
  for (const [full, b] of Object.entries(FULL)) {
    const a = full.match(/\d+/g).map(Number), c = sig.match(/\d+/g).map(Number);
    const d = a.map((x, i) => x - c[i]);
    if (d.every(x => x >= 0) && d.reduce((p, q) => p + q, 0) === 1) out.push([b, ['Quadrat', 'Rechteck', 'Dreieck', 'Kreis', 'Kreisausschnitt'][d.indexOf(1)]]);
  }
  return out;
}
const cellsOf = svg => [...svg.matchAll(/<rect class="nf" x="([\d.]+)" y="([\d.]+)" width="30" height="30"/g)].map(m => [(+m[2] - 3) / 30, (+m[1] - 3) / 30]);
const textsOf = svg => [...svg.matchAll(/<text class="nl" x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(m => ({ c: (+m[1] - 18) / 30, r: (+m[2] - 25) / 30, s: m[3] }));
// Würfel falten mit Drehungen im Raum: Jede Fläche hat eine Richtung; beim Kippen über eine Kante drehen sich alle.
const ROT = { E: ([x, y, z]) => [z, y, -x], W: ([x, y, z]) => [-z, y, x], N: ([x, y, z]) => [x, z, -y], S: ([x, y, z]) => [x, -z, y] };
export function fold3D(cells) {
  const start = { 'x+': [1, 0, 0], 'x-': [-1, 0, 0], 'y+': [0, 1, 0], 'y-': [0, -1, 0], 'z+': [0, 0, 1], 'z-': [0, 0, -1] };
  const floor = n => Object.entries(n).find(([, v]) => v[0] === 0 && v[1] === 0 && v[2] === -1)[0];
  const res = new Map(); const k0 = cells[0].join(); res.set(k0, floor(start));
  const q = [[cells[0], start]];
  while (q.length) {
    const [[r, c], n] = q.shift();
    for (const [dr, dc, dir] of [[0, 1, 'E'], [0, -1, 'W'], [-1, 0, 'N'], [1, 0, 'S']]) {
      const nb = [r + dr, c + dc], k = nb.join();
      if (res.has(k) || !cells.some(x => x[0] === nb[0] && x[1] === nb[1])) continue;
      const nn = Object.fromEntries(Object.entries(n).map(([l, v]) => [l, ROT[dir](v)]));
      res.set(k, floor(nn)); q.push([nb, nn]);
    }
  }
  return res;
}
const opposite = l => l[0] + (l[1] === '+' ? '-' : '+');
const foldsToCube = cells => cells.length === 6 && new Set(fold3D(cells).values()).size === 6;
// Probe des Faltens: Unter allen 35 Sechslingen sind genau 11 Würfelnetze.
{
  const norm = cs => { const mr = Math.min(...cs.map(c => c[0])), mc = Math.min(...cs.map(c => c[1])); return cs.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const key = cs => norm(cs).map(c => c.join()).join(';');
  const sym = cs => [0, 1, 2, 3].flatMap(k => [false, true].map(fl => { let x = cs.map(([r, c]) => [r, fl ? -c : c]); for (let i = 0; i < k; i++) x = x.map(([r, c]) => [c, -r]); return key(x); })).sort()[0];
  let all = new Map([[sym([[0, 0]]), [[0, 0]]]]);
  for (let n = 2; n <= 6; n++) { const nx = new Map(); for (const cs of all.values()) for (const [r, c] of cs) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (cs.some(x => x[0] === r + a && x[1] === c + b)) continue; const ncs = [...cs, [r + a, c + b]]; const k = sym(ncs); if (!nx.has(k)) nx.set(k, ncs); } all = nx; }
  const nets = [...all.values()].filter(foldsToCube).length;
  if (all.size !== 35 || nets !== 11) throw new Error(`Falt-Prüfer kaputt: ${all.size} Sechslinge, ${nets} Würfelnetze`);
}

/* ---------- Schriftliche Rechnungen lesen ---------- */
function colRows(fig) {
  const row = cls => { const m = fig.match(new RegExp(`<tr class="${cls}">(.*?)</tr>`)); if (!m) return null; return [...m[1].matchAll(/<td(?: class="op")?>(.*?)<\/td>/g)].map(x => strip(x[1])); };
  const asNum = cells => (cells ? Number(cells.slice(1).join('') || 0) : null);
  return { a: asNum(row('za')), b: asNum(row('zb')), op: row('zb') && row('zb')[0], r: asNum(row('zr')), carry: row('ue'), bCells: row('zb') };
}
const qs = n => String(n).split('').reduce((a, b) => a + +b, 0);
const evalExpr = s => { const p = txt(s).replace(/=.*$/, '').trim().split(/ ([+−]) /); let v = N(p[0]); for (let i = 1; i < p.length; i += 2) v += (p[i] === '+' ? 1 : -1) * N(p[i + 1]); return v; };
const allSame = n => new Set(String(n)).size === 1;
const allDiff = n => new Set(String(n)).size === String(n).length;
const maxSame = n => { const c = {}; for (const d of String(n)) c[d] = (c[d] || 0) + 1; return Math.max(...Object.values(c)); };

// Zahlenrätsel: jeder Satz wird zu einer Bedingung, dann alle Zahlen bis 10 000 durchprobieren
const W = { einen: 1, zwei: 2, drei: 3, vier: 4, 'fünf': 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
function riddlePreds(text) {
  const sentences = txt(text).match(/[^.]+\./g).map(s => s.trim());
  const preds = []; let near = null, ref = null;
  for (const s of sentences) {
    let m;
    if ((m = s.match(/^Der Nachfolger der Zahl ist ([\d ]+)\.$/))) { const v = N(m[1]); preds.push(n => n + 1 === v); }
    else if ((m = s.match(/^Der Vorgänger der Zahl ist ([\d ]+)\.$/))) { const v = N(m[1]); preds.push(n => n - 1 === v); }
    else if ((m = s.match(/^Die Zahl liegt (\S+) (10|100|1000)er-Schritte (nach|vor) ([\d ]+)\.$/))) { const k = W[m[1]], u = +m[2], v = N(m[4]); preds.push(n => (m[3] === 'nach' ? n === v + k * u : n === v - k * u)); }
    else if ((m = s.match(/^Die Zahl hat die (Nachbarzehner|Nachbarhunderter) ([\d ]+) und ([\d ]+)\.$/))) { const u = UNIT[m[1]], a = N(m[2]), b = N(m[3]); preds.push(n => n % u !== 0 && Math.floor(n / u) * u === a && a + u === b); }
    else if ((m = s.match(/^Der Einer ist (\d)\.$/))) { const e = +m[1]; preds.push(n => n % 10 === e); }
    else if ((m = s.match(/^Die Zahl liegt zwischen ([\d ]+) und ([\d ]+)\.$/))) { const a = N(m[1]), b = N(m[2]); preds.push(n => n > a && n < b); }
    else if (s === 'Sie hat drei gleiche Ziffern.') preds.push(n => maxSame(n) === 3);
    else if (s === 'Der Einer und der Zehner sind gleich.') preds.push(n => n % 10 === Math.floor(n / 10) % 10);
    else if ((m = s.match(/^Sie liegt möglichst nah an ([\d ]+)\.$/))) near = N(m[1]);
    else if ((m = s.match(/^Ein (Nachbarhunderter|Nachbartausender) der Zahl heißt ([\d ]+)\.$/))) { ref = { u: UNIT[m[1]], v: N(m[2]) }; const r0 = ref; preds.push(n => n % r0.u !== 0 && (Math.floor(n / r0.u) * r0.u === r0.v || Math.floor(n / r0.u) * r0.u + r0.u === r0.v)); }
    else if ((m = s.match(/^Er ist um ([\d ]+) (größer|kleiner) als die Zahl\.$/))) { const d = N(m[1]), r0 = ref; preds.push(n => (m[2] === 'größer' ? r0.v === n + d : r0.v === n - d)); }
    else if ((m = s.match(/^Der (Vorgänger|Nachfolger) der Zahl hat vier gleiche Ziffern\.$/))) { const off = m[1] === 'Vorgänger' ? -1 : 1; ref = { off }; preds.push(n => allSame(n + off) && String(n + off).length === 4); }
    else if ((m = s.match(/^Er liegt zwischen ([\d ]+) und ([\d ]+)\.$/))) { const a = N(m[1]), b = N(m[2]), off = ref.off; preds.push(n => n + off > a && n + off < b); }
    else throw new Error('Rätselsatz nicht lesbar: ' + s);
  }
  let sol = []; for (let n = 1; n <= 10000; n++) if (preds.every(p => p(n))) sol.push(n);
  if (near != null && sol.length) { const d = Math.min(...sol.map(x => Math.abs(x - near))); sol = sol.filter(x => Math.abs(x - near) === d); }
  return sol;
}

export function verify(t, T, where) {
  const g = t.g, fs = fieldsOf(t);
  const eqNum = (got, want, msg) => T.ok(Math.abs(got - want) < 1e-9, `${where}: ${msg} (erwartet ${want}, Lösung ${got})`);
  for (const p of fs) if (Number.isFinite(p.ans) && !['kzahl', 'nauge', 'sklecks', 'skette', 'ssprung', 'spass', 'sadd', 'ssub'].includes(g)) T.ok(p.ans >= 0 && p.ans <= 10000, `${where}: Zahl außerhalb von 0 bis 10 000: ${p.ans}`);
  if (g === 'slesen') {
    const svg = t.fig.match(/<svg[\s\S]*<\/svg>/)[0], L = readLineSVG(svg);
    eqNum(fs[0].ans, L.at(L.x), 'Fähnchen falsch abgelesen');
  } else if (g === 'smark') {
    const want = numsIn(t.text)[0], ks = Object.keys(t.labels).map(Number).sort((a, b) => a - b);
    const per = (N(t.labels[ks[1]]) - N(t.labels[ks[0]])) / (ks[1] - ks[0]);
    eqNum(N(t.labels[ks[0]]) + (t.ans - ks[0]) * per, want, 'markierte Stelle falsch');
    T.ok(Object.values(t.labels).every(v => N(v) >= 0 && N(v) <= 10000), `${where}: Zahlenstrahl über 10 000`);
  } else if (g === 'smitte') {
    const [a, b] = numsIn(strs(t)[0]); eqNum(fs[0].ans, (a + b) / 2, 'Mitte falsch');
    T.ok(Number.isInteger((a + b) / 2), `${where}: Mitte keine ganze Zahl`);
  } else if (g === 'sfolge') {
    const shown = numsIn(strs(t)[0]);
    const d = shown.slice(1).map((x, i) => x - shown[i]);
    const rule = d.every(x => x === d[0]) ? [d[0]] : (d.length >= 3 && d[0] === d[2] ? [d[0], d[1]] : null);
    T.ok(rule, `${where}: keine eindeutige Regel in ${shown.join(', ')}`);
    if (rule) { let v = shown[shown.length - 1]; let k = shown.length - 1; fs.forEach((p, i) => { v += rule[k % rule.length]; k++; eqNum(p.ans, v, `Folge Glied ${i + 1} falsch`); }); }
  } else if (g === 'svn') {
    for (const row of t.table.rows) {
      const gi = row.findIndex(c => c.txt != null), gv = N(txt(row[gi].txt)), n = gv - (gi - 1);
      row.forEach((c, i) => { if (c.f != null) eqNum(t.parts[c.f].ans, n - 1 + i, `Tabelle V/Zahl/N falsch (Zeile mit ${gv})`); });
    }
  } else if (g === 'snz') {
    const u = unitIn(t.prompt), n = numsIn(strs(t)[0])[0];
    T.ok(n % u !== 0, `${where}: Zahl ist selbst ein voller ${u}er`);
    eqNum(fs[0].ans, Math.floor(n / u) * u, 'kleiner Nachbar falsch'); eqNum(fs[1].ans, Math.floor(n / u) * u + u, 'großer Nachbar falsch');
  } else if (g === 'snaeher') {
    const u = unitIn(t.prompt), n = numsIn(t.prompt).pop(), lo = Math.floor(n / u) * u, hi = lo + u;
    const want = n - lo < hi - n ? String(lo) : n - lo > hi - n ? String(hi) : 'beide gleich weit';
    T.ok(t.opts.map(o => txt(o).replace(/\s/g, '')).indexOf(want.replace(/\s/g, '')) === t.ans, `${where}: näherer Nachbar falsch (${n}: ${want})`);
  } else if (g === 'ssprung') {
    const u = unitIn(t.prompt);
    if (fs.length === 1) {
      const [d, X] = numsIn(strs(t)[0]); const plus = /^\+/.test(txt(strs(t)[0]));
      const n = plus ? X - d : X + d; eqNum(fs[0].ans, n, 'Ausgangszahl falsch');
      T.ok(X === (plus ? Math.floor(n / u) * u + u : Math.floor(n / u) * u), `${where}: Ziel ist nicht der ${plus ? 'größere' : 'kleinere'} Nachbar`);
    } else {
      const n = numsIn(strs(t)[0])[0], hi = numsIn(strs(t)[1])[0], lo = numsIn(strs(t)[3])[0];
      T.ok(hi === Math.floor(n / u) * u + u && lo === Math.floor(n / u) * u, `${where}: Nachbarn falsch`);
      eqNum(fs[0].ans, hi - n, 'Sprung nach oben falsch'); eqNum(fs[1].ans, n - lo, 'Sprung nach unten falsch');
    }
  } else if (g === 'skette') {
    const n = numsIn(strs(t)[0])[0], end = numsIn(strs(t).pop())[0], back = /Zurück/.test(t.prompt);
    let v = n; const targets = [10, 100, 1000].map(u => { v = back ? Math.floor((v - 1) / u) * u : Math.floor(v / u) * u + u; return v; });
    let w = n; fs.forEach((p, i) => { w = back ? w - p.ans : w + p.ans; eqNum(w, targets[i], `Sprung ${i + 1} landet nicht beim Nachbar-${[10, 100, 1000][i]}er`); T.ok(p.ans > 0, `${where}: Sprung 0`); });
    eqNum(w, end, 'Endzahl stimmt nicht');
  } else if (g === 'stab') {
    const n = N(txt(t.prompt).match(/von ([\d ]+) ein/)[1]);
    const lo = { Tausender: Math.floor(n / 1000) * 1000, Hunderter: Math.floor(n / 100) * 100, Zehner: Math.floor(n / 10) * 10, 'V und N': n - 1 };
    const hi = { Tausender: lo.Tausender + 1000, Hunderter: lo.Hunderter + 100, Zehner: lo.Zehner + 10, 'V und N': n + 1 };
    T.ok(n % 10 !== 0, `${where}: Zahl ohne Einer, Nachbarzehner nicht eindeutig`);
    T.ok(t.table.rows.length === 4 && t.table.head[1] === 'kleiner' && t.table.head[2] === 'größer', `${where}: Tabelle falsch aufgebaut`);
    for (const r of t.table.rows) { const k = txt(r[0].txt); T.ok(k in lo, `${where}: unbekannte Zeile ${k}`); eqNum(t.parts[r[1].f].ans, lo[k], `${k} kleiner falsch`); eqNum(t.parts[r[2].f].ans, hi[k], `${k} größer falsch`); }
  } else if (g === 'scmp') {
    const sp = [...t.fig.matchAll(/<span>([^<]*)<\/span>/g)].map(m => m[1]);
    const a = evalExpr(sp[0]), b = N(sp[1]);
    T.ok(txt(t.opts[t.ans]) === (a < b ? '<' : a > b ? '>' : '='), `${where}: Vergleichszeichen falsch (${a} ? ${b})`);
  } else if (g === 'sord') {
    const v = t.ord.map(i => N(t.items[i]));
    T.ok(v.every((x, i) => !i || (t.asc ? x > v[i - 1] : x < v[i - 1])), `${where}: Reihenfolge falsch ${v.join(', ')}`);
    T.ok(t.asc === /kleinsten/.test(t.prompt), `${where}: Richtung passt nicht zur Frage`);
  } else if (g === 'spass') {
    const s = txt(t.prompt), ns = numsIn(t.prompt), lo = Math.min(...ns), hi = Math.max(...ns);
    T.ok(/< ▢ </.test(s) || /> ▢ >/.test(s), `${where}: Ungleichung nicht lesbar`);
    if (fs.length === 1) eqNum(fs[0].ans, hi - lo - 1, 'Anzahl falsch');
    else { eqNum(fs[0].ans, lo + 1, 'erste passende Zahl falsch'); eqNum(fs[1].ans, hi - 1, 'letzte passende Zahl falsch'); }
  } else if (g === 'snext') {
    const s = txt(t.prompt), X = numsIn(t.prompt)[0];
    let want;
    if (/verschiedene Ziffern/.test(s)) { want = X - 1; while (!allDiff(want)) want--; }
    else if (/vier gleiche Ziffern/.test(s)) { want = X + 1; while (!(allSame(want) && String(want).length === 4)) want++; }
    else if (/größte/.test(s)) { T.ok(/> ▢/.test(s), `${where}: Zeichen passt nicht`); want = X - 1; }
    else { T.ok(/< ▢/.test(s), `${where}: Zeichen passt nicht`); want = X + 1; }
    eqNum(fs[0].ans, want, 'passende Zahl falsch');
  } else if (g === 'srat') {
    const sol = riddlePreds(t.text);
    T.ok(sol.length === 1, `${where}: Rätsel hat ${sol.length} Lösungen (${sol.slice(0, 5).join(', ')}): ${txt(t.text)}`);
    if (sol.length === 1) eqNum(fs[0].ans, sol[0], 'Rätsel-Lösung falsch');
  } else if (g === 'rkopf' || g === 'rgesch') {
    eqNum(fs[0].ans, evalExpr(strs(t)[0]), 'Rechnung falsch');
  } else if (g === 'rweg') {
    const target = evalExpr(t.prompt.match(/<b>(.*?)<\/b>/)[1]);
    const hits = t.opts.map(o => evalExpr(o) === target);
    T.ok(hits.filter(Boolean).length === 1 && hits[t.ans], `${where}: Rechenweg nicht eindeutig (${t.opts.join(' | ')}; Ziel ${target})`);
  } else if (g === 'rbegriff') {
    const s = txt(t.text); const n = numsIn(t.text); let want;
    if (/beiden Summanden.*Summe\?/.test(s)) want = n[0] + n[1];
    else if (/Minuend ist .* Subtrahend ist .*Differenz\?/.test(s)) want = n[0] - n[1];
    else if (/eine Summand ist .* Summe ist .*andere Summand\?/.test(s)) want = n[1] - n[0];
    else if (/Differenz ist .* Subtrahend ist .*Minuend\?/.test(s)) want = n[0] + n[1];
    else if (/Minuend ist .* Differenz ist .*Subtrahend\?/.test(s)) want = n[0] - n[1];
    else throw new Error('Fachbegriff-Rätsel nicht lesbar: ' + s);
    eqNum(fs[0].ans, want, 'Fachbegriff-Rätsel falsch');
  } else if (g === 'rbegwahl') {
    const eq = txt(t.fig), m = eq.match(/^([\d ]+) ([+−]) ([\d ]+) = ([\d ]+)$/), x = numsIn(t.prompt)[0];
    const [a, b, c] = [N(m[1]), N(m[3]), N(m[4])];
    T.ok(m[2] === '+' ? a + b === c : a - b === c, `${where}: Aufgabe falsch gerechnet`);
    const role = m[2] === '+' ? (x === c ? 'Summe' : 'Summand') : (x === a ? 'Minuend' : x === b ? 'Subtrahend' : 'Differenz');
    T.ok([a, b, c].filter(v => v === x).length === 1 || (m[2] === '+' && a === b && x === a), `${where}: Zahl kommt mehrfach vor`);
    T.ok(t.opts[t.ans] === role, `${where}: Fachbegriff falsch (${x} ist ${role})`);
  } else if (g === 'rpaeck') {
    t.table.rows.forEach((r, i) => eqNum(t.parts[r[1].f].ans, evalExpr(r[0].txt), `Päckchen Zeile ${i + 1} falsch`));
  } else if (g === 'rregel') {
    const rows = [...t.fig.matchAll(/<td>(.*?)<\/td>/g)].map(m => txt(m[1]).match(/^([\d ]+) ([+−]) ([\d ]+) = ([\d ]+)$/)).map(m => [N(m[1]), m[2], N(m[3]), N(m[4])]);
    rows.forEach(([a, op, b, c], i) => T.ok(op === '+' ? a + b === c : a - b === c, `${where}: Päckchen-Zeile ${i + 1} falsch gerechnet`));
    const da = rows[1][0] - rows[0][0], db = rows[1][2] - rows[0][2], dc = rows[1][3] - rows[0][3], op = rows[0][1];
    let want;
    if (op === '+' && da && db === -da) want = /Die Summe bleibt gleich/;
    else if (op === '+' && (da || db) && !(da && db)) want = new RegExp(`Summand wird immer um ${dc} größer, die Summe wird auch um ${dc} größer`);
    else if (op === '−' && da && !db) want = new RegExp(`Minuend wird immer um ${da} größer, die Differenz wird auch um ${dc} größer`);
    else if (op === '−' && db && !da) want = new RegExp(`Subtrahend wird immer um ${db} größer, die Differenz wird um ${-dc} kleiner`);
    const hits = t.opts.map(o => want && want.test(o));
    T.ok(hits.filter(Boolean).length === 1 && hits[t.ans], `${where}: Beschreibung des Päckchens passt nicht (${t.opts[t.ans]})`);
  } else if (g === 'sadd' || g === 'ssub') {
    const c = colRows(t.fig); const r = g === 'sadd' ? null : c.a - c.b;
    if (g === 'sadd') {
      const nums = [...t.fig.matchAll(/<tr class="z[ab]">(.*?)<\/tr>/g)].map(m => Number([...m[1].matchAll(/<td(?: class="op")?>(.*?)<\/td>/g)].slice(1).map(x => strip(x[1])).join('')));
      const sum = nums.reduce((a, b) => a + b, 0); eqNum(fs[0].ans, sum, 'Summe falsch');
      if (fs[1]) eqNum(fs[1].ans, qs(sum), 'Quersumme falsch');
    } else { eqNum(fs[0].ans, r, 'Differenz falsch'); if (fs[1]) eqNum(fs[1].ans, qs(r), 'Quersumme falsch'); T.ok(c.op === '−', `${where}: Rechenzeichen fehlt`); }
  } else if (g === 'sfehler') {
    const c = colRows(t.fig);
    const shifted = c.bCells[c.bCells.length - 1] === '0' && /\d/.test(c.bCells[1] + c.bCells[2]);
    // Flos Zahl b steht so in der Tafel; ist sie nach links gerutscht, ist die eigentliche Zahl b / 10
    let type;
    if (c.r === c.a + c.b && shifted) type = 'nicht stellengerecht aufgeschrieben';
    else {
      const ok = c.a + c.b, gd = String(c.r).padStart(4, '0'), od = String(ok).padStart(4, '0');
      const diff = [0, 1, 2, 3].filter(i => gd[i] !== od[i]);
      T.ok(diff.length === 1, `${where}: Flos Ergebnis weicht nicht in genau einer Stelle ab (${c.a} + ${c.b} = ${ok}, Flo: ${c.r})`);
      const i = diff[0];
      // Übertrag in Spalte i kommt aus der Spalte rechts davon
      const p = 3 - i; const lowA = c.a % 10 ** p, lowB = c.b % 10 ** p; const needCarry = i < 3 && lowA + lowB >= 10 ** p;
      const dd = (+gd[i] - +od[i] + 10) % 10;
      type = dd === 9 && needCarry ? 'Übertrag fehlt' : dd === 1 && !needCarry ? 'falscher Übertrag' : 'Ziffern falsch addiert';
    }
    T.ok(t.opts[t.ans] === type, `${where}: Fehlerart falsch (erwartet ${type}, Lösung ${t.opts[t.ans]})`);
  } else if (g === 'sklecks') {
    const rows = t.table.rows.map(r => r.slice(1));
    const op = txt(t.table.rows[1][0].txt);
    const unknown = []; rows.forEach((r, ri) => r.forEach((c, ci) => { if (c.f != null) unknown.push([ri, ci, c.f]); }));
    T.ok(unknown.length <= 5, `${where}: zu viele Kleckse`);
    const sols = [];
    for (let m = 0; m < 10 ** unknown.length; m++) {
      const val = rows.map(r => r.map(c => (c.f != null ? null : Number(txt(c.txt)))));
      let x = m; for (const [ri, ci] of unknown) { val[ri][ci] = x % 10; x = Math.floor(x / 10); }
      const [a, b, c] = val.map(ds => Number(ds.join('')));
      if (op === '+' ? a + b === c : a - b === c) sols.push(unknown.map(([ri, ci]) => val[ri][ci]));
    }
    T.ok(sols.length === 1, `${where}: Klecksaufgabe hat ${sols.length} Lösungen`);
    if (sols.length === 1) unknown.forEach(([, , fi], k) => eqNum(t.parts[fi].ans, sols[0][k], `Klecks ${k + 1} falsch`));
  } else if (g === 'sbereich') {
    const [lo, hi] = numsIn(t.prompt), a = numsIn(t.fig)[0];
    const hits = t.opts.map(o => { const s = a + N(o); return s > lo && s < hi; });
    T.ok(hits.filter(Boolean).length === 1 && hits[t.ans], `${where}: nicht genau eine Zahl passt`);
  } else if (g === 'spaul') {
    const wrong = t.tokens.map((s, i) => [i, evalExpr(s), numsIn(s.split('=')[1])[0]]).filter(([, a, b]) => a !== b).map(x => x[0]);
    T.eq(wrong.join(), [...t.ans].sort((a, b) => a - b).join(), `${where}: Pauls falsche Rechnungen`);
  } else if (g === 'kname') {
    const b = bodyFromSVG(t.fig); T.ok(t.opts[t.ans] === b, `${where}: Bild zeigt ${b}, Lösung ${t.opts[t.ans]}`);
    T.ok(t.opts.filter(o => o === b).length === 1, `${where}: Körper mehrfach in den Optionen`);
  } else if (g === 'kzahl') {
    const b = bodyFromSVG(t.fig), name = nameIn(strs(t)[0])[0];
    T.ok(b === name, `${where}: Bild (${b}) passt nicht zum Namen (${name})`);
    for (const p of fs) { const key = PROP[p.suf]; T.ok(key && K[name][key] != null, `${where}: unklare Frage ${p.suf}`); if (key) eqNum(p.ans, K[name][key], `${p.suf} von ${name} falsch`); }
  } else if (g === 'kraetsel') {
    const hit = clueBody(txt(t.text)); const inOpts = t.opts.filter(o => hit.includes(o));
    T.ok(inOpts.length === 1 && hit.includes(t.opts[t.ans]), `${where}: Rätsel nicht eindeutig (${txt(t.text)} → ${hit.join('/')}; Optionen ${t.opts.join(', ')})`);
  } else if (g === 'kstimmt') {
    const truth = t.tokens.map(s => statementTrue(txt(s)));
    T.eq(truth.map((x, i) => (x ? i : -1)).filter(i => i >= 0).join(), [...t.ans].sort((a, b) => a - b).join(), `${where}: richtige Aussagen falsch markiert`);
  } else if (g === 'kalltag') {
    t.left.forEach((l, i) => T.ok(THING[l] === t.right[t.pairs[i]], `${where}: ${l} ist kein ${t.right[t.pairs[i]]}`));
  } else if (g === 'kform') {
    const name = t.fig ? bodyFromSVG(t.fig) : nameIn(t.prompt)[0];
    T.ok(FORMEN[t.opts[t.ans]] === name, `${where}: Flächen von ${name} falsch (${t.opts[t.ans]})`);
    T.ok(t.opts.filter(o => FORMEN[o] === name).length === 1, `${where}: Flächenbeschreibung doppelt`);
  } else if (g === 'nkoerper') {
    if (!t.fig) T.ok(t.opts[t.ans] === 'Kugel' && /kein/.test(t.prompt), `${where}: Körper ohne Netz falsch`);
    else {
      const b = netBody(t.fig); T.ok(b.length === 1 && t.opts[t.ans] === b[0], `${where}: Netz zeigt ${b.join('/')}, Lösung ${t.opts[t.ans]}`);
      if (b[0] === 'Würfel') T.ok(foldsToCube(cellsOf(t.fig)), `${where}: Würfelnetz lässt sich nicht falten`);
    }
  } else if (g === 'nfehlt') {
    const cand = netBody(t.fig, true);
    if (/Welche Form/.test(t.prompt)) { const shapes = [...new Set(cand.map(c => c[1]))]; T.ok(shapes.length === 1 && t.opts[t.ans] === shapes[0], `${where}: fehlende Form nicht eindeutig (${cand.map(c => c.join(':')).join(', ')})`); }
    else { const bs = cand.map(c => c[0]).filter(b => t.opts.includes(b)); T.ok(bs.length === 1 && t.opts[t.ans] === bs[0], `${where}: Körper zum unvollständigen Netz nicht eindeutig (${cand.map(c => c.join(':')).join(', ')})`); }
    const cs = cellsOf(t.fig);
    if (cs.length === 5 && netShapes(t.fig).re === 0) {
      // fehlendes Würfel-Quadrat: Es muss eine Stelle geben, an der ein sechstes Quadrat ein Würfelnetz ergibt
      const spots = []; for (const [r, c] of cs) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [r + a, c + b]; if (!cs.some(x => x[0] === n[0] && x[1] === n[1])) spots.push(n); }
      T.ok(spots.some(s => foldsToCube([...cs, s])), `${where}: Lücke lässt sich nicht zu einem Würfelnetz ergänzen`);
    }
  } else if (g === 'nwuerfel') {
    const ok = t.tokens.map(s => foldsToCube(cellsOf(s)));
    T.eq(ok.map((x, i) => (x ? i : -1)).filter(i => i >= 0).join(), [...t.ans].sort((a, b) => a - b).join(), `${where}: Würfelnetze falsch erkannt`);
    T.ok(t.tokens.every(s => cellsOf(s).length === 6), `${where}: Netz ohne 6 Quadrate`);
  } else if (g === 'nzuord') {
    t.left.forEach((l, i) => { const b = netBody(t.right[t.pairs[i]]); T.ok(b.length === 1 && b[0] === l, `${where}: Netz für ${l} zeigt ${b.join('/')}`); });
  } else if (g === 'ngegen' || g === 'nauge') {
    const svg = t.fig, cells = cellsOf(svg), labs = textsOf(svg);
    T.ok(foldsToCube(cells), `${where}: kein Würfelnetz`);
    const f = fold3D(cells); const labAt = (r, c) => labs.find(x => Math.abs(x.r - r) < 0.01 && Math.abs(x.c - c) < 0.01).s;
    const faceOf = new Map(cells.map(c => [labAt(c[0], c[1]), f.get(c.join())]));
    const oppOf = l => [...faceOf.entries()].find(([, fc]) => fc === opposite(faceOf.get(l)))[0];
    if (g === 'ngegen') { const x = txt(t.prompt).match(/gegenüber von ([A-F])/)[1]; T.ok(t.opts[t.ans] === oppOf(x), `${where}: gegenüber von ${x} liegt ${oppOf(x)}, Lösung ${t.opts[t.ans]}`); }
    else {
      eqNum(fs[0].ans, 7 - Number(oppOf('?')), 'Augenzahl falsch');
      const nums = [...faceOf.keys()].filter(k => k !== '?').map(Number).concat(fs[0].ans).sort();
      T.eq(nums.join(), '1,2,3,4,5,6', `${where}: nicht alle Augenzahlen 1 bis 6`);
      for (const k of faceOf.keys()) if (k !== '?' && oppOf(k) !== '?') T.ok(+k + +oppOf(k) === 7, `${where}: ${k} und ${oppOf(k)} liegen gegenüber, Summe nicht 7`);
    }
  } else T.ok(false, `${where}: kein Prüfer für ${g}`);
}
