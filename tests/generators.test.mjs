// Generatoren-Test: Jede Aufgabe wird tausendfach erzeugt und unabhängig nachgerechnet.
import { suite } from './lib/harness.mjs';
import { strip } from './lib/quantity.mjs';
import { PACKS } from '../js/content.js';
import { checkField, fieldText } from '../js/core/check.js';
import { packSkills } from '../js/core/planner.js';
import { RAID_PACK } from '../js/world/raid.js';

export const typedOf = p => fieldText(p).match(/^[−\d\u202f\u00a0 ,]+/)[0].trim();
const N = Number(process.env.N || 250);
const T = suite('Generatoren');
const BAD = /undefined|NaN|\bnull\b|Infinity|\[object/;
const fields = t => (t.kind === 'steps' ? t.stages.flatMap(s => s.parts) : t.parts || []).filter(p => p && typeof p === 'object');
const allText = t => { const out = []; const walk = (v, k) => { if (k === 'vis' || k === 'gen') return; if (typeof v === 'string') { if (!(k === 'fig' && /svg/.test(v))) out.push(v); } else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) walk(vv, kk); }; walk(t, ''); return out.join(' ¦ '); };

function structural(t, where) {
  T.ok(!BAD.test(allText(t)), `${where}: verdächtiger Text (${(allText(t).match(new RegExp('.{40}(' + BAD.source + ').{20}')) || [''])[0]})`);
  T.ok(t.prompt && t.skill && t.seed, `${where}: Aufgabe ohne Frage/Thema/Seed`);
  T.ok(t.kind === 'steps' ? t.stages.every(s => s.steps?.length && s.hint) : (t.steps && t.steps.filter(Boolean).length > 0), `${where}: kein Lösungsweg`);
  T.ok(t.kind === 'steps' || t.hint, `${where}: kein Tipp`);
  for (const p of fields(t)) {
    T.ok(Number.isFinite(p.ans) || Array.isArray(p.acc), `${where}: Feld ohne gültige Lösung`);
    if (Number.isFinite(p.ans)) {
      T.ok(p.ans >= 0, `${where}: negative Lösung ${p.ans}`);
      T.ok(Math.abs(p.ans * 1000 - Math.round(p.ans * 1000)) < 1e-6, `${where}: mehr als 3 Nachkommastellen (${p.ans})`);
      // Die eigene Musterlösung muss als richtig erkannt werden
      const typed = fieldText(p).match(/^[−\d\u202f\u00a0 ,]+/)[0].trim();
      T.ok(checkField(p, typed).ok, `${where}: Musterlösung „${typed}“ wird nicht akzeptiert`);
    }
  }
  if (t.kind === 'choice') {
    const o = t.opts.map(x => strip(x));
    T.ok(new Set(o).size === o.length, `${where}: doppelte Antwortoptionen ${o.join(' | ')}`);
    T.ok(Number.isInteger(t.ans) && t.ans >= 0 && t.ans < o.length, `${where}: Lösungsindex außerhalb`);
    T.ok(o.every(x => x.length > 0), `${where}: leere Option`);
  }
  if (t.kind === 'order') {
    T.ok(new Set(t.items).size === t.items.length, `${where}: doppelte Kärtchen`);
    T.ok([...t.ord].sort().join() === t.items.map((_, i) => i).join(), `${where}: Reihenfolge keine Permutation`);
  }
  if (t.kind === 'match') {
    T.ok(new Set(t.right).size === t.right.length && new Set(t.left).size === t.left.length, `${where}: doppelte Zuordnungskarten`);
    T.ok([...t.pairs].sort().join() === t.left.map((_, i) => i).join(), `${where}: Zuordnung keine Permutation`);
  }
  if (t.kind === 'cloze') {
    T.ok(t.gaps.every(g => t.bank.includes(g)), `${where}: Lösungswort fehlt in der Wörterbank`);
    T.ok(new Set(t.bank).size === t.bank.length, `${where}: doppelte Wörter in der Bank`);
  }
  if (t.kind === 'mark') {
    T.ok(t.ans.length >= 1 && t.ans.every(i => i >= 0 && i < t.tokens.length), `${where}: Markier-Lösung außerhalb`);
    T.ok(new Set(t.tokens).size === t.tokens.length, `${where}: doppelte Zeilen`);
  }
  if (t.kind === 'split') {
    T.ok(t.words.length >= 2 && t.ans.length >= 1 && t.ans.every(i => Number.isInteger(i) && i >= 0 && i < t.words.length - 1), `${where}: Trennstriche außerhalb`);
    T.ok(new Set(t.ans).size === t.ans.length, `${where}: doppelte Trennstriche`);
  }
  if (t.kind === 'line') T.ok(Number.isInteger(t.ans) && t.ans > 0 && t.ans < t.ticks, `${where}: Zielstrich außerhalb (${t.ans}/${t.ticks})`);
  // Lösungsweg passt zur Lösung: jede Lösungszahl kommt im Lösungsweg vor
  if (t.kind === 'fill' || t.kind === 'steps') {
    const stepsTxt = strip((t.kind === 'steps' ? t.stages.flatMap(s => s.steps) : t.steps).join(' ')).replace(/[  ]/g, ' ');
    for (const p of fields(t)) {
      if (!Number.isFinite(p.ans) || p.ans === 0) continue;
      const n1 = fieldText(p).replace(/ ?[^\d\s,−]+$/, '').replace(/:$/, '').replace(/[  ]/g, ' ').trim();
      const alt = [n1, n1.replace(/^0(\d)$/, '$1'), n1.replace(/,(\d)0$/, ',$1'), String(p.ans).replace('.', ','), n1.replace(/ /g, '')];
      T.ok(alt.some(a => stepsTxt.includes(a)), `${where}: Lösung ${n1} steht nicht im Lösungsweg`);
    }
  }
}

// ---------- unabhängiges Nachrechnen: ein Prüfer pro Paket (tests/verify/<paket-id>.mjs) ----------
const VERIFY = {};
for (const pack of PACKS) { try { VERIFY[pack.id] = (await import(`./verify/${pack.id}.mjs`)).verify; } catch (e) { T.ok(false, `${pack.id}: kein Prüfer in tests/verify (${e.message})`); } }
const verify = (pack, t, where) => VERIFY[pack.id] && VERIFY[pack.id](t, T, where);

// ---------- alle Themen aller Pakete ----------
for (const pack of PACKS) {
  const entries = new Map();
  for (const s of pack.sections) for (const l of s.lv) for (const e of l.mix) entries.set(e[0] + ':' + e[1] + ':' + (e[4] || ''), e);
  for (const b of pack.boss.tasks) entries.set(b[0] + ':' + b[1] + ':' + (b[3] || ''), [b[0], b[1], b[2], 1, b[3]]);
  // Themen, die aus „gemischt“ entstehen, auch einzeln (Schwachstellen-Training ruft sie so auf)
  const resolved = new Set();
  let total = 0;
  for (const [, e] of entries) for (const tier of [1, 2, 3, 4]) for (let i = 1; i <= N; i++) {
    const seed = (i * 2654435761 + tier * 97 + e[0].length * 13) >>> 0 || 1;
    let t; const where = `${pack.id} ${e[0]}/${e[1]} Stufe ${tier} Seed ${seed}`;
    try { t = pack.make(e[0], e[1], tier, e[4], seed); } catch (err) { T.ok(false, `${where}: Absturz ${err.message}`); continue; }
    total++; resolved.add(t.skill);
    structural(t, where); verify(pack, t, where);
    const again = pack.make(e[0], e[1], tier, e[4], seed);
    T.ok(JSON.stringify(again) === JSON.stringify(t), `${where}: gleicher Seed ergibt andere Aufgabe`);
  }
  for (const sk of resolved) { const [g, sys] = sk.split(':'); for (const tier of [1, 2, 3]) for (let i = 1; i <= 60; i++) { const seed = i * 7 + tier; try { const t = pack.make(g, sys, tier, null, seed); structural(t, `${pack.id} ${sk} (einzeln) Stufe ${tier} Seed ${seed}`); total++; } catch (err) { T.ok(false, `${pack.id} ${sk} einzeln: Absturz ${err.message}`); } } }
  for (const id of packSkills(pack).keys()) T.ok(pack.skillName(id.split('/')[1]).length > 3, `${id}: kein Name`);
  console.log(`  ${pack.id}: ${entries.size} Aufgabenvorlagen, ${resolved.size} Themen, ${total} Aufgaben erzeugt`);
}

// ---------- Raid-Rechnen (Mitspieler ohne eigene Lernwelt): unabhängig nachgerechnet ----------
{
  const LIM = { k2: [0, 100], k3: [0, 1000], k4: [0, 20000], profi: [0, 20000] };
  let total = 0;
  for (const lvl of RAID_PACK.levels) for (const tier of [1, 2]) for (let i = 1; i <= N * 4; i++) {
    const seed = (i * 2246822519 + tier * 31 + lvl.length) >>> 0 || 1; const where = `raid ${lvl} Stufe ${tier} Seed ${seed}`;
    let t; try { t = RAID_PACK.make('rechnen', lvl, tier, null, seed); } catch (err) { T.ok(false, `${where}: Absturz ${err.message}`); continue; }
    total++; structural(t, where);
    const m = strip(t.parts[0]).replace(/[\u202f\u00a0 ]/g, '').match(/^(\d+)([+−·:])(\d+)=$/);
    T.ok(m, `${where}: Aufgabe nicht lesbar: ${t.parts[0]}`); if (!m) continue;
    const a = +m[1], b = +m[3], ans = t.parts[1].ans;
    const want = m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '·' ? a * b : a / b;
    T.ok(Number.isInteger(want) && want === ans, `${where}: ${a} ${m[2]} ${b} ≠ ${ans}`);
    T.ok(want >= 0 && want <= LIM[lvl][1] && Math.max(a, b) <= LIM[lvl][1], `${where}: Zahl außerhalb des Bereichs für ${lvl}: ${a} ${m[2]} ${b}`);
    if (lvl === 'k2' || lvl === 'k3') T.ok(!(m[2] === '·' || m[2] === ':') || Math.min(a, b) <= 10 && (m[2] === ':' ? ans <= 10 && b <= 10 : Math.max(a, b) <= 10), `${where}: kein Einmaleins: ${a} ${m[2]} ${b}`);
    T.eq(RAID_PACK.answerText(t), fieldText(t.parts[1]), `${where}: Lösungstext passt nicht`);
    T.ok(JSON.stringify(RAID_PACK.make('rechnen', lvl, tier, null, seed)) === JSON.stringify(t), `${where}: gleicher Seed ergibt andere Aufgabe`);
  }
  console.log(`  raid-rechnen: ${RAID_PACK.levels.length} Niveaus, ${total} Aufgaben erzeugt`);
}
process.exitCode = T.done() ? 0 : 1;
