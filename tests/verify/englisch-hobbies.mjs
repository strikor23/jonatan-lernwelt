// Unabhängiges Nachprüfen für das Paket „Hobbies and sports“.
// Gelesen wird nur, was das Kind sieht; die richtige Antwort wird mit eigenen Tabellen neu bestimmt.
import { strip } from '../lib/quantity.mjs';
import { checkField } from '../../js/core/check.js';

const T_ = s => strip(String(s ?? '')).replace(/\s+/g, ' ').trim();
// Eigene Tabellen (bewusst nicht aus dem Paket importiert)
const PIC = { '🎾': 'playing tennis', '🏊': 'swimming', '🚲': 'riding a bike', '🎸': 'playing the guitar', '📚': 'reading books', '⛸️': 'ice skating', '🎹': 'playing the piano', '🏂': 'snowboarding', '⚽': 'playing football', '🐎': 'riding a horse', '🛹': 'skateboarding', '🏀': 'playing basketball', '💃': 'dancing', '⛳': 'playing golf', '🏃': 'running' };
const DE = { 'Tennis spielen': 'playing tennis', 'Schwimmen': 'swimming', 'Fahrrad fahren': 'riding a bike', 'Gitarre spielen': 'playing the guitar', 'Bücher lesen': 'reading books', 'Schlittschuh laufen': 'ice skating', 'Klavier spielen': 'playing the piano', 'Snowboard fahren': 'snowboarding', 'Fußball spielen': 'playing football', 'Reiten': 'riding a horse', 'Skateboard fahren': 'skateboarding', 'Basketball spielen': 'playing basketball', 'Tanzen': 'dancing', 'Golf spielen': 'playing golf', 'Laufen': 'running' };
const GIRL = /\b(Mia|Lena|Emma|Sophie|Hanna|Lily|Zoe|Ella)\b/, BOY = /\b(Ben|Max|Leo|Finn|Noah|Tom|Jack|Luke)\b/;
const ING = v => (/^(swim|run|shop|jog)$/.test(v) ? v + v.slice(-1) + 'ing' : /[^e]e$/.test(v) ? v.slice(0, -1) + 'ing' : v + 'ing');
const SPORT = [[/egg|\b15 players/, 'rugby'], [/squad|acrobatics|They like dancing/, 'cheerleading'], [/zones|\b7 players|like basketball/, 'netball'], [/\bbat\b|\b9 players|USA/, 'baseball'], [/goalkeeper|\b11 players|round ball/, 'football'], [/basket\.|\b5 players|bounce/, 'basketball'], [/racket|yellow|net in/, 'tennis'], [/hole|very small|grass/, 'golf']];
const sportOf = s => { const hits = new Set(SPORT.filter(([re]) => re.test(s)).map(x => x[1])); return hits.size === 1 ? [...hits][0] : null; };
const FOOD = { pizza: 'Pizza', spaghetti: 'Spaghetti', chips: 'Pommes', chicken: 'Hähnchen', pancakes: 'Pfannkuchen', 'ice cream': 'Eis' };
const PET = { dogs: 'Hunde', cats: 'Katzen', horses: 'Pferde', rabbits: 'Kaninchen', birds: 'Vögel' };
const fields = t => (t.parts || []).filter(p => p && typeof p === 'object');
const picsIn = s => Object.keys(PIC).filter(p => String(s).includes(p));

export function verify(t, T, where) {
  const prm = t.prompt + ' ' + (t.text || '');
  // Jede englische Musterlösung wird als richtig erkannt, auch ohne Satzzeichen, in Kleinschrift (außer I/Namen) und mit Langform
  for (const p of fields(t)) {
    T.ok(p.en && p.acc.length, `${where}: Textfeld ohne Englisch-Prüfung`);
    for (const a of p.acc) {
      T.ok(checkField(p, a).ok, `${where}: Lösung „${a}“ wird nicht akzeptiert`);
      T.ok(checkField(p, a.replace(/[.!?]$/, '')).ok, `${where}: ohne Punkt nicht akzeptiert: ${a}`);
      T.ok(checkField(p, a.replace(/I'm/g, 'I am').replace(/can't/g, 'cannot')).ok, `${where}: Langform nicht akzeptiert: ${a}`);
      T.ok(!checkField(p, a + 'x').ok, `${where}: falsche Antwort wird akzeptiert`);
    }
  }
  const g = t.g;
  if (g === 'hpic') t.left.forEach((l, i) => T.eq(t.right[t.pairs[i]], PIC[l], `${where}: Bild ${l}`));
  if (g === 'hchoose' || g === 'hlisten') {
    const want = g === 'hchoose' ? PIC[picsIn(t.prompt)[0]] : t.say.match(/is (.+)\.$/)[1];
    const got = g === 'hchoose' ? t.opts[t.ans] : PIC[t.opts[t.ans]];
    T.eq(got, want, `${where}: falsche Lösung`);
    if (g === 'hchoose') T.ok(t.opts.filter(o => o === want).length === 1, `${where}: Lösung doppelt`);
  }
  if (g === 'hwrite') { const want = picsIn(t.prompt).length ? PIC[picsIn(t.prompt)[0]] : DE[T_(t.prompt).match(/Englisch\? (.+)$/)[1]]; T.eq(fields(t)[0].acc[0], want, `${where}: falsches Hobby`); }
  if (g === 'hspell') { const ok = new Set(Object.values(PIC)); const bad = t.tokens.map((x, i) => (ok.has(x) ? -1 : i)).filter(i => i >= 0); T.eq(bad.join(), t.ans.join(), `${where}: Fehlerwörter stimmen nicht`); }
  if (g === 'hing') { const v = t.prompt.match(/I like to (\w+)\./)[1]; T.eq(fields(t)[0].acc[0], ING(v), `${where}: -ing-Form von ${v}`); }
  if (g === 'hhis' && t.kind === 'choice') T.eq(t.opts[t.ans], GIRL.test(t.prompt) ? 'Her' : 'His', `${where}: His/Her`);
  if (g === 'hhis' && t.kind === 'cloze') {
    const txt = t.seg.map(s => (typeof s === 'string' ? s : '#')).join('');
    const parts = txt.split('<br>'); const want = [];
    const names = (t.prompt + txt).match(new RegExp(`${GIRL.source}|${BOY.source}`, 'g'));
    parts.forEach((p, k) => { const nm = parts.length > 1 ? p.match(/This is (\w+)/)[1] : names[0]; want.push(GIRL.test(nm) ? 'Her' : 'His', /# hobbies #/.test(p) ? 'are' : 'is'); });
    T.eq(t.gaps.join(), want.join(), `${where}: Lücken`);
  }
  if (g === 'hisare') {
    const pos = GIRL.test(t.prompt) ? 'Her' : 'His', a = t.opts[t.ans];
    if (t.tier === 1) T.eq(a, /and/.test(t.prompt) ? 'are' : 'is', `${where}: is/are`);
    else if (t.tier === 2) T.eq(a, /are/.test(t.prompt.split('___')[1]) ? 'hobbies' : 'hobby', `${where}: hobby/hobbies`);
    else { T.ok(a.startsWith(pos + ' ') && (/ and /.test(a) ? / hobbies are /.test(a) : / hobby is /.test(a)), `${where}: richtiger Satz ${a}`); const hob = a.replace(/^\w+ hobb(y is|ies are) /, '').replace(/\.$/, '').split(' and '); T.ok(hob.every(h => Object.values(PIC).includes(h)), `${where}: Schreibfehler in der Lösung`); }
  }
  if (g === 'hsent') { const f = fields(t), pos = GIRL.test(t.prompt + (t.parts || []).filter(p => typeof p === 'string').join(' ')) ? 'Her' : 'His'; const all = f.map(p => p.acc[0]).join(' '); const ps = picsIn(t.prompt).map(p => PIC[p]); for (const h of ps) T.ok(all.includes(h), `${where}: ${h} fehlt`); if (t.tier >= 2) T.ok(all.includes(pos), `${where}: ${pos} fehlt`); }
  if (g === 'canask' && t.kind === 'fill') T.ok(/^Can you [a-z ]+\?$/.test(fields(t)[0].acc[0]), `${where}: Frage`);
  if (t.kind === 'order') {
    const said = t.ord.map(i => t.items[i]).join(' ');
    if (g === 'hord') T.ok(/^(This is \w+\. )?(His|Her) (hobby is|hobbies are) /.test(said), `${where}: Satzbau ${said}`);
    if (g === 'canask') T.ok(/^Can you [a-z ]+\?$/.test(said), `${where}: Frage ${said}`);
    if (g === 'intorder') T.ok(/^Hi, \w+\. How are you\? Hi, I'm fine, thanks\. Can you .+\? (Yes, I can\.|No, I can't\.) Thank you for the interview\./.test(said), `${where}: Interview-Reihenfolge ${said}`);
  }
  if (g === 'canans' || g === 'canwrite') { const yes = prm.includes('✅'); const a = g === 'canans' ? t.opts[t.ans] : fields(t)[0].acc[0]; T.eq(a, yes ? 'Yes, I can.' : "No, I can't.", `${where}: kurze Antwort`); }
  if (g === 'sport') {
    if (t.kind === 'choice') T.eq(t.opts[t.ans], sportOf(T_(t.text)), `${where}: Sportart`);
    else t.left.forEach((l, i) => T.eq(t.right[t.pairs[i]], sportOf(l), `${where}: Sportart ${l}`));
  }
  if (g === 'mecard') {
    const fig = T_(t.fig);
    if (t.tier >= 3) T.eq(t.gaps.join('|'), ['My name is', "I'm", 'I live in', 'My hobbies are', "I'm", 'My favourite food is', 'I like'].join('|'), `${where}: Satzanfänge`);
    else for (const w of t.gaps) {
      const age = { eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }[w];
      const ok = age ? fig.includes(`Alter: ${age} Jahre`) : fig.includes(w) || Object.entries(DE).some(([de, en]) => en === w && fig.includes(de)) || (FOOD[w] && fig.includes('Lieblingsessen: ' ) && fig.includes(FOOD[w])) || (PET[w] && fig.includes('mag: ' + '') && fig.includes(PET[w]));
      T.ok(ok, `${where}: ${w} passt nicht zum Steckbrief`);
    }
  }
  if (g === 'mepaul') {
    const wrong = s => /name are|year old|hobbys|hobbies is|^I in |favourit |likes |in [a-z]+\.$/.test(s) || (/^My hobbies are /.test(s) && !s.replace(/^My hobbies are /, '').replace(/\.$/, '').split(' and ').every(h => Object.values(PIC).includes(h)));
    T.eq(t.tokens.map((x, i) => (wrong(x) ? i : -1)).filter(i => i >= 0).join(), t.ans.join(), `${where}: Pauls Fehler`);
  }
}
