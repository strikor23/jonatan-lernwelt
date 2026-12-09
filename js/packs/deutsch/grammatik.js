// Inhaltspaket „Grammatik-Probe“ (Deutsch 4. Klasse, Zebra 4 Arbeitsheft, Wiederholungsseiten W):
// Satzarten (S. 25), wörtliche Rede (S. 26), Satzglieder mit Umstellprobe (S. 27), Subjekt (S. 28),
// Prädikat auch zweiteilig (S. 29), Zeit- und Ortsbestimmungen (S. 30), Präpositionen (S. 31),
// Verben und Wortfelder (S. 33), b/p, d/t, g/k durch Verlängern (S. 12, 34), Wortfamilien (S. 24).
// Alle Sätze sind eigene Abwandlungen. Deutsche Antworten werden exakt geprüft (Groß/klein, Umlaute).
import { setSeed, newSeed, rnd, R, pick, shuf } from '../../core/rng.js';

const F = (acc, o) => Object.assign({ acc: [...new Set(acc)] }, o || {});
const isF = p => p && typeof p === 'object';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const u = s => `<u>${s}</u>`;
const satz = s => `<span class="satz">${s}</span>`;

/* ================= Satzbaukasten (für Satzglieder, Subjekt, Prädikat, Zeit und Ort) ================= */
// Subjekt: [am Satzanfang, mitten im Satz, Einzahl/Mehrzahl]
export const SUBJ = [
  ['Franz', 'Franz', 's'], ['Mia', 'Mia', 's'], ['Der König', 'der König', 's'], ['Meine Tante', 'meine Tante', 's'], ['Ein Frosch', 'ein Frosch', 's'],
  ['Unser Trainer', 'unser Trainer', 's'], ['Die alte Eule', 'die alte Eule', 's'], ['Der kleine Hund', 'der kleine Hund', 's'], ['Opa', 'Opa', 's'], ['Mein Bruder', 'mein Bruder', 's'],
  ['Wir', 'wir', 'p'], ['Die Kinder', 'die Kinder', 'p'], ['Meine Freunde', 'meine Freunde', 'p'], ['Oma und Opa', 'Oma und Opa', 'p'],
];
// Verben: [Grundform, er/sie/es-Form, Objekte oder null, Art des Ortes]
export const VACT = [
  ['lesen', 'liest', ['ein Buch', 'einen Comic', 'die Zeitung'], 'wo'], ['spielen', 'spielt', ['Fußball', 'Schach', 'Karten'], 'wo'], ['singen', 'singt', ['ein Lied'], 'wo'],
  ['malen', 'malt', ['ein Bild'], 'wo'], ['kochen', 'kocht', ['eine Suppe', 'Nudeln'], 'wo'], ['schlafen', 'schläft', null, 'wo'], ['frühstücken', 'frühstückt', null, 'wo'],
  ['tanzen', 'tanzt', null, 'wo'], ['turnen', 'turnt', null, 'wo'], ['träumen', 'träumt', null, 'wo'], ['schreiben', 'schreibt', ['einen Brief'], 'wo'], ['stricken', 'strickt', ['einen Schal'], 'wo'],
  ['gehen', 'geht', null, 'wohin'], ['fahren', 'fährt', null, 'wohin'], ['laufen', 'läuft', null, 'wohin'], ['fliegen', 'fliegt', null, 'wohin'], ['rennen', 'rennt', null, 'wohin'], ['reiten', 'reitet', null, 'wohin'],
  ['kommen', 'kommt', null, 'woher'],
];
// Zweiteilige Prädikate: [er-Form, Endteil, wir-Form, Objekte oder null]
export const VSEP = [
  ['räumt', 'auf', 'räumen', ['das Zimmer', 'den Keller']], ['packt', 'ein', 'packen', ['das Geschenk', 'die Tasche']], ['kauft', 'ein', 'kaufen', null], ['steht', 'auf', 'stehen', null],
  ['ruft', 'an', 'rufen', ['den Trainer', 'die Lehrerin']], ['holt', 'ab', 'holen', ['das Paket', 'den Schlüssel']], ['spielt', 'mit', 'spielen', null], ['kommt', 'vorbei', 'kommen', null],
];
export const ZEIT = {
  wann: ['heute', 'morgen', 'am Montag', 'nach der Schule', 'um acht Uhr', 'abends', 'im Sommer', 'jeden Morgen', 'bald', 'am Wochenende', 'nachts'],
  seit: ['seit gestern', 'seit einer Woche', 'seit Montag', 'seit dem Frühling'],
  lange: ['zwei Stunden', 'den ganzen Tag', 'eine halbe Stunde', 'drei Tage lang'],
};
export const ORT = {
  wo: ['im Garten', 'in der Küche', 'auf dem Sportplatz', 'im Wald', 'am See', 'in der Schule', 'unter dem Baum', 'auf der Wiese', 'im Schwimmbad', 'in der Badewanne', 'hinter dem Haus'],
  wohin: ['in die Stadt', 'in den Wald', 'nach Hause', 'zum See', 'ins Kino', 'auf den Sportplatz', 'nach Berlin', 'zur Schule'],
  woher: ['aus dem Wald', 'aus der Schule', 'vom Sportplatz', 'aus der Stadt', 'von der Arbeit', 'aus dem Kino'],
};
export const QZ = { wann: 'Wann?', seit: 'Seit wann?', lange: 'Wie lange?' };
export const QO = { wo: 'Wo?', wohin: 'Wohin?', woher: 'Woher?' };
const QS = 'Wer oder was?', QP = 'Was tut …?';
const ROLE = { S: 'Subjekt', P: 'Prädikat', Z: 'Zeitbestimmung', O: 'Ortsbestimmung' };

// Baut einen Satz aus Satzgliedern. o: { z, o, obj, sep, zt: erlaubte Zeitarten, start: 'S'|'Z'|'O'|'rnd', frage }
// Ergebnis: chunks in Satzreihenfolge [{ r, t, q }], r: S, P, P2 (Endteil), Z, O, X (anderes Satzglied, z. B. ein Buch)
function build(o) {
  const s = pick(SUBJ);
  let P, P2 = null, objs, okind;
  if (o.sep) { const v = pick(VSEP); P = s[2] === 's' ? v[0] : v[2]; P2 = v[1]; objs = v[3]; okind = 'wo'; }
  else { const v = pick(o.okind ? VACT.filter(x => x[3] === o.okind) : VACT); P = s[2] === 's' ? v[1] : v[0]; objs = v[2]; okind = v[3]; }
  const parts = { S: { r: 'S', t: s[1], first: s[0], q: QS }, P: { r: 'P', t: P, q: QP } };
  if (o.z) { const zt = okind === 'wo' && !o.sep ? pick(o.zt || ['wann', 'wann', 'seit', 'lange']) : 'wann'; parts.Z = { r: 'Z', t: pick(ZEIT[zt]), q: QZ[zt], k: zt }; }
  if (o.o) parts.O = { r: 'O', t: pick(ORT[okind]), q: QO[okind], k: okind };
  if (o.obj && objs) parts.X = { r: 'X', t: pick(objs), q: '' };
  const rest = ['Z', 'O', 'X'].filter(k => parts[k]);
  let order;
  if (o.frage) order = ['P', 'S', ...rest];
  else {
    const can = ['S', ...['Z', 'O'].filter(k => parts[k])];
    const st = o.start && o.start !== 'rnd' && can.includes(o.start) ? o.start : o.start === 'rnd' ? pick(can) : 'S';
    order = st === 'S' ? ['S', 'P', ...rest] : [st, 'P', 'S', ...rest.filter(k => k !== st)];
  }
  const chunks = order.map(k => Object.assign({}, parts[k]));
  if (P2) chunks.push({ r: 'P2', t: P2, q: QP });
  chunks.forEach((c, i) => { if (i === 0) c.t = c.r === 'S' ? c.first : cap(c.t); delete c.first; });
  const end = o.frage ? '?' : '.';
  return { chunks, end, s, P, P2, text: chunks.map(c => c.t).join(' ') + end };
}
// Satz, in dem kein Wort doppelt vorkommt (für Antipp-Aufgaben)
function buildU(o) { for (let i = 0; i < 80; i++) { const b = build(o); const w = words(b); if (new Set(w).size === w.length) return b; } return build(o); }
const words = b => b.text.split(' ');
// Index der Wörter je Satzglied
function wordIdx(b) { const out = []; let k = 0; b.chunks.forEach(c => { const n = c.t.split(' ').length; out.push([...Array(n)].map((_, j) => k + j)); k += n; }); return out; }
const cutsOf = b => { const wi = wordIdx(b); return wi.slice(0, -1).map(a => a[a.length - 1]); };
const sayChunks = b => b.chunks.map(c => c.t).join(' | ') + b.end;
const roleText = b => b.chunks.filter(c => c.r !== 'X').map(c => `${c.r === 'P2' ? 'Prädikat (2. Teil)' : ROLE[c.r]}: <b>${c.t}</b>${c.q ? ` <span class="mut">(${c.r === 'P2' ? 'gehört zu ' + b.P : c.q})</span>` : ''}`);

/* ================= 1. Satzarten (S. 25) ================= */
// [Satz ohne Schlusszeichen, Art] A = Aussagesatz, F = Fragesatz, B = Aufforderungssatz; o = Fragesatz ohne Fragewort / Aufforderung mit bitte
export const SAETZE = [
  ['Ich habe Hunger', 'A'], ['Heute gibt es Suppe', 'A'], ['Der Hund bellt laut', 'A'], ['Wir fahren morgen ans Meer', 'A'], ['Mein Bruder spielt Fußball', 'A'],
  ['Im Wald wohnt eine alte Eule', 'A'], ['Die Schule beginnt um acht Uhr', 'A'], ['Draußen regnet es', 'A'], ['Lena hat eine neue Gitarre', 'A'], ['Der Kater schleicht durch den Garten', 'A'],
  ['Wann gibt es endlich Essen', 'F'], ['Wie hast du das geschafft', 'F'], ['Wo bist du', 'F'], ['Wer hat meinen Ball', 'F'], ['Was machst du heute', 'F'],
  ['Warum lachst du', 'F'], ['Wohin fährt der Bus', 'F'], ['Wie spät ist es', 'F'], ['Woher kommst du', 'F'],
  ['Kommst du mit ins Kino', 'F', 'o'], ['Hast du Hunger', 'F', 'o'], ['Spielst du mit mir', 'F', 'o'], ['Ist das dein Fahrrad', 'F', 'o'], ['Kannst du mir helfen', 'F', 'o'], ['Regnet es draußen', 'F', 'o'], ['Magst du Pizza', 'F', 'o'],
  ['Pack deine Tasche', 'B'], ['Putz dir die Zähne', 'B'], ['Komm sofort her', 'B'], ['Hör mir gut zu', 'B'], ['Gib mir den Ball', 'B'], ['Lies den Text genau', 'B'], ['Wasch dir die Hände', 'B'], ['Sei leise', 'B'],
  ['Räum bitte dein Zimmer auf', 'B', 'o'], ['Bitte schließ die Tür', 'B', 'o'], ['Hilf mir bitte', 'B', 'o'],
];
const ART = { A: 'Aussagesatz', F: 'Fragesatz', B: 'Aufforderungssatz' };
const MARK = { A: '.', F: '?', B: '!' };
const artPool = t => SAETZE.filter(x => (t === 1 ? !x[2] : true));
const artWhy = x => x[1] === 'A' ? 'Mit diesem Satz wird etwas erzählt oder festgestellt.' : x[1] === 'F' ? (x[2] ? 'Das Verb steht vorn und danach kommt, wer gefragt wird (du, es, das …): Hier wird etwas gefragt.' : 'Der Satz beginnt mit einem Fragewort (W-Wort).') : 'Das Verb vorn steht in der Befehlsform: Jemand wird aufgefordert, etwas zu tun.';

function gSart(t) {
  let x;
  if (t >= 3) x = pick(SAETZE.filter(y => y[2]));
  else x = pick(artPool(t));
  const opts = ['Aussagesatz', 'Fragesatz', 'Aufforderungssatz'];
  return { kind: 'choice', prompt: 'Welche Satzart ist das? Das Satzzeichen am Ende fehlt.', text: satz(x[0] + ' …'), opts, ans: opts.indexOf(ART[x[1]]),
    hint: 'Erzählt der Satz etwas? Fragt er? Oder fordert er jemanden auf? Achte auf den Satzanfang: W-Wort, Verb mit du oder Befehlsform.',
    steps: [artWhy(x), `Also ein <b>${ART[x[1]]}</b>: ${x[0]}${MARK[x[1]]}`] };
}
function gSzeichen(t) {
  const n = t === 1 ? 3 : 4;
  let xs;
  do xs = shuf(t === 1 ? artPool(1) : SAETZE).slice(0, n); while (new Set(xs.map(x => x[1])).size < Math.min(3, n));
  const seg = [], gaps = [];
  xs.forEach((x, i) => { if (i) seg.push('<br>'); seg.push(x[0], { gap: i }); gaps.push(MARK[x[1]]); });
  return { kind: 'cloze', prompt: 'Ergänze die Satzzeichen: Punkt, Fragezeichen oder Ausrufezeichen.', seg, gaps, bank: ['.', '?', '!'],
    hint: 'Aussagesatz: Punkt. Fragesatz: Fragezeichen. Aufforderungssatz: Ausrufezeichen.',
    steps: xs.map(x => `${x[0]}<b>${MARK[x[1]]}</b> <span class="mut">(${ART[x[1]]})</span>`), ansText: xs.map(x => x[0] + MARK[x[1]]).join(' ') };
}
// Befehlsform: [Grundform, Formen, Rest des Satzes]; schwierige (stark) nur ab Stufe 3
export const BEFEHL = [
  ['packen', ['Pack', 'Packe'], 'deine Tasche!'], ['putzen', ['Putz', 'Putze'], 'deine Zähne!'], ['waschen', ['Wasch', 'Wasche'], 'dein Gesicht!'], ['gehen', ['Geh', 'Gehe'], 'jetzt ins Bett!'],
  ['holen', ['Hol', 'Hole'], 'bitte den Ball!'], ['kommen', ['Komm', 'Komme'], 'schnell her!'], ['machen', ['Mach', 'Mache'], 'das Licht aus!'], ['spielen', ['Spiel', 'Spiele'], 'leise!'],
  ['räumen', ['Räum', 'Räume'], 'dein Zimmer auf!'], ['schreiben', ['Schreib', 'Schreibe'], 'deinen Namen auf das Blatt!'], ['trinken', ['Trink', 'Trinke'], 'genug Wasser!'],
  ['lesen', ['Lies'], 'den Text genau!', 1], ['geben', ['Gib'], 'mir den Stift!', 1], ['nehmen', ['Nimm'], 'deine Jacke mit!', 1], ['helfen', ['Hilf'], 'mir bitte!', 1],
  ['essen', ['Iss'], 'deinen Teller leer!', 1], ['sprechen', ['Sprich'], 'bitte lauter!', 1], ['vergessen', ['Vergiss'], 'deine Mütze nicht!', 1], ['werfen', ['Wirf'], 'den Ball zu mir!', 1],
];
function gBefehl(t) {
  const b = pick(BEFEHL.filter(x => (t === 1 ? !x[3] : t === 2 ? true : x[3])));
  return { kind: 'fill', prompt: `Bilde mit dem Verb <b>${b[0]}</b> einen Aufforderungssatz.`, parts: [F(b[1], { w: 8 }), b[2]],
    hint: b[3] ? `Achtung, ${b[0]} ist ein besonderes Verb: Aus dem e im Wortstamm wird ein i, und es gibt kein e am Ende (lesen → Lies!, geben → Gib!). Satzanfang groß!` : 'Die Befehlsform ist der Wortstamm, manchmal mit e am Ende: packen → Pack! oder Packe! Satzanfang groß!',
    steps: [`${b[0]} → Befehlsform: <b>${b[1].join('</b> oder <b>')}</b>`, `${b[1][0]} ${b[2]}`] };
}
function gSmark(t) {
  const want = pick(['F', 'B', 'A']);
  let xs; const n = t === 1 ? 4 : 5;
  do xs = shuf(t === 1 ? artPool(1) : SAETZE).slice(0, n); while (!xs.some(x => x[1] === want) || xs.every(x => x[1] === want) || (t >= 3 && !xs.some(x => x[2])));
  const ans = xs.map((x, i) => (x[1] === want ? i : -1)).filter(i => i >= 0);
  return { kind: 'mark', lines: true, prompt: `Tippe alle <b>${ART[want]}e</b> an. Die Satzzeichen hat der Wirrwarr gefressen.`, tokens: xs.map(x => x[0] + ' …'), ans,
    hint: want === 'F' ? 'Fragesätze beginnen mit einem W-Wort oder mit dem Verb, gefolgt von du, es, das …' : want === 'B' ? 'Aufforderungssätze beginnen mit dem Verb in der Befehlsform (Pack! Gib! Komm!), manchmal mit bitte.' : 'Aussagesätze erzählen etwas. Meist steht vorn, wer etwas tut, und das Verb an zweiter Stelle.',
    steps: xs.map(x => `${x[0]}${MARK[x[1]]} → ${ART[x[1]]}`) };
}

/* ================= 2. Wörtliche Rede (S. 26) ================= */
// [Begleitsatz, wörtliche Rede ohne Schlusszeichen, Schlusszeichen]
export const REDE = [
  ['Mama fragt', 'Wie war es heute in der Schule', '?'], ['Tom erzählt', 'Wir haben einen neuen Schüler', '.'], ['Lena fragt', 'Spielst du mit mir', '?'],
  ['Der Trainer ruft', 'Lauf schneller', '!'], ['Opa erzählt', 'Früher stand hier eine Mühle', '.'], ['Ben flüstert', 'Ich habe ein Geheimnis', '.'],
  ['Die Lehrerin sagt', 'Packt eure Hefte aus', '!'], ['Mia fragt', 'Wann fährt der Bus', '?'], ['Papa fragt', 'Hast du deine Hausaufgaben gemacht', '?'],
  ['Die Eule warnt', 'Pass auf die Dornen auf', '!'], ['Jonas antwortet', 'Ja, das finde ich gut', '.'], ['Oma bittet', 'Hilf mir bitte beim Tragen', '!'],
  ['Der Kater fragt', 'Wo ist mein Futter', '?'], ['Emma meint', 'Das ist eine gute Idee', '.'], ['Laura fragt', 'Warum liegt dein Teddy im Kühlschrank', '?'],
  ['Max antwortet', 'Er mag es kalt', '.'], ['Der Schiedsrichter ruft', 'Stopp, das war Foul', '!'], ['Lina fragt', 'Kommst du morgen mit', '?'],
];
const Q1 = '„', Q2 = '“';
const redeOK = r => `${r[0]}: ${Q1}${r[1]}${r[2]}${Q2}`;
function gRedezeichen(t) {
  const rs = shuf(REDE).slice(0, t === 1 ? 2 : 3);
  const seg = [], gaps = [];
  rs.forEach((r, i) => {
    if (i) seg.push('<br>');
    const endGap = t >= 3 && r[2] === '?';
    seg.push(r[0], { gap: gaps.length }, ' ', { gap: gaps.length + 1 }, r[1]); gaps.push(':', Q1);
    if (endGap) { seg.push({ gap: gaps.length }); gaps.push('?'); } else seg.push(r[2]);
    seg.push({ gap: gaps.length }); gaps.push(Q2);
  });
  const bank = t >= 3 ? [':', Q1, Q2, '.', '?', ','] : [':', Q1, Q2, ','];
  return { kind: 'cloze', prompt: 'Setz Doppelpunkt und Redezeichen ein.', seg, gaps, bank,
    hint: 'Nach dem Begleitsatz kommt ein Doppelpunkt. Am Anfang der wörtlichen Rede stehen die Redezeichen unten („), am Ende oben (“). Das Satzzeichen der Rede steht vor den Redezeichen oben.',
    steps: rs.map(r => `<b>${redeOK(r)}</b>`), ansText: rs.map(redeOK).join(' ') };
}
// Pauls Fehler in der wörtlichen Rede
const REDE_BAD = [
  r => `${r[0]} ${Q1}${r[1]}${r[2]}${Q2}`,               // Doppelpunkt fehlt
  r => `${r[0]}: ${Q2}${r[1]}${r[2]}${Q2}`,              // Redezeichen am Anfang oben
  r => `${r[0]}: ${Q1}${r[1]}${Q2}${r[2]}`,              // Satzzeichen hinter den Redezeichen
  r => `${r[0]}: ${Q1}${r[1]}${r[2]}`,                   // Redezeichen am Ende fehlen
  r => `${r[0]}: ${r[1]}${r[2]}`,                         // gar keine Redezeichen
];
const BAD_WHY = ['Der Doppelpunkt nach dem Begleitsatz fehlt.', 'Am Anfang der Rede stehen die Redezeichen unten („).', 'Das Satzzeichen gehört vor die Redezeichen oben.', 'Am Ende fehlen die Redezeichen oben (“).', 'Die Redezeichen fehlen ganz.'];
function gRedepaul(t) {
  const n = t === 1 ? 3 : 4, nb = t >= 3 ? 2 : 1;
  const rs = shuf(REDE).slice(0, n);
  const bad = shuf(rs.map((_, i) => i)).slice(0, nb).sort((a, b) => a - b);
  const kinds = shuf([0, 1, 2, 3, 4]).slice(0, nb);
  const tokens = rs.map((r, i) => (bad.includes(i) ? REDE_BAD[kinds[bad.indexOf(i)]](r) : redeOK(r)));
  return { kind: 'mark', lines: true, prompt: `Paul der Patzer-Pinguin hat wörtliche Rede aufgeschrieben. ${nb === 1 ? 'Ein Satz ist' : 'Zwei Sätze sind'} falsch. Tippe ${nb === 1 ? 'ihn' : 'sie'} an.`, tokens, ans: bad,
    hint: 'Prüf jeden Satz in vier Schritten: Doppelpunkt? Redezeichen unten am Anfang? Satzzeichen der Rede? Redezeichen oben am Ende?',
    steps: bad.map((i, k) => `${tokens[i]} → ${BAD_WHY[kinds[k]]} Richtig: <b>${redeOK(rs[i])}</b>`) };
}
// Sprechblase als wörtliche Rede aufschreiben. Anführungszeichen dürfen auch als " getippt werden.
function gRedeschreib(t) {
  const r = pick(REDE);
  const inner = `${r[1]}${r[2]}`;
  const acc = [redeOK(r), `${r[0]}:${Q1}${r[1]}${r[2]}${Q2}`];
  return { kind: 'fill', prompt: `Schreib die Sprechblase als wörtliche Rede mit dem Begleitsatz „${r[0]}“ auf.`, text: `<span class="bub">${inner}</span>${t === 1 ? `<br><span class="mask">${r[0]}: „ … ${r[2]}“</span>` : ''}`,
    parts: [F(acc, { long: true })],
    hint: 'Begleitsatz, Doppelpunkt, Redezeichen unten, die Rede mit ihrem Satzzeichen, Redezeichen oben. Auf der Tastatur gehen die Redezeichen mit Umschalt + 2.',
    steps: [`Begleitsatz: ${r[0]}`, `Doppelpunkt und Redezeichen: <b>${redeOK(r)}</b>`] };
}
function gRedeteil(t) {
  const r = pick(REDE);
  const opts = shuf([r[0], `${r[1]}${r[2]}`, ...(t >= 2 ? [r[0].split(' ').slice(-1)[0]] : [])]);
  const askB = rnd() < 0.5;
  const ok = askB ? r[0] : `${r[1]}${r[2]}`;
  return { kind: 'choice', prompt: `Was ist hier ${askB ? 'der <b>Begleitsatz</b>' : 'die <b>wörtliche Rede</b>'}?`, text: satz(redeOK(r)), opts, ans: opts.indexOf(ok),
    hint: 'Der Begleitsatz sagt, wer spricht und wie. Die wörtliche Rede ist das, was gesprochen wird: Sie steht zwischen den Redezeichen.',
    steps: [`Begleitsatz: <b>${r[0]}</b>`, `Wörtliche Rede: <b>${r[1]}${r[2]}</b>`] };
}

/* ================= 3. Satzglieder und Umstellprobe (S. 27) ================= */
const glOpts = t => t === 1 ? { z: rnd() < 0.5, o: true, obj: false } : t === 2 ? { z: true, o: true, obj: rnd() < 0.4, start: 'rnd' } : { z: true, o: rnd() < 0.7, obj: true, sep: rnd() < 0.5, start: 'rnd' };
function gTrenne(t) {
  const b = build(glOpts(t));
  return { kind: 'split', prompt: 'Trenne die Satzglieder durch Striche voneinander.', words: words(b), ans: cutsOf(b),
    hint: 'Mach die Umstellprobe: Stell den Satz in Gedanken um. Wörter, die dabei zusammenbleiben, sind ein Satzglied.' + (t >= 3 ? ' Ein zweiteiliges Prädikat hat zwei Teile an verschiedenen Stellen.' : ''),
    steps: [`Satzglieder: <b>${sayChunks(b)}</b>`, ...roleText(b)], ansText: sayChunks(b) };
}
function orderSpec(b) {
  // Gültige Reihenfolgen: Satzglied am Anfang wie verlangt, Prädikat an 2. Stelle (Frage: an 1.), Subjekt direkt danach, Rest beliebig
  const rs = b.chunks.map(c => c.r);
  const head = b.end === '?' ? ['P', 'S'] : rs[0] === 'S' ? ['S', 'P'] : [rs[0], 'P', 'S'];
  const rest = rs.filter(r => !head.includes(r));
  const perm = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perm(a.filter((_, j) => j !== i)).map(p => [x, ...p])));
  return perm(rest).map(p => [...head, ...p]);
}
function gUmstell(t) {
  const frage = t >= 3 && rnd() < 0.5;
  const b = build({ z: true, o: t >= 2 || rnd() < 0.5, obj: t >= 2 && rnd() < 0.5, start: frage ? 'S' : t === 1 ? pick(['Z', 'S']) : pick(['Z', 'O', 'S']), frage });
  const lowC = b.chunks.map(c => (c.r === 'S' ? (SUBJ.find(s => s[0] === c.t || s[1] === c.t) || [0, c.t])[1] : low1Keep(c)));
  const sh = shuf(lowC.map((_, i) => i));
  const byRole = r => b.chunks.findIndex(c => c.r === r);
  const ords = orderSpec(b).map(seq => seq.map(r => sh.indexOf(byRole(r))));
  const first = b.chunks[0];
  const prompt = frage ? 'Bilde einen <b>Fragesatz</b> ohne Fragewort. Tippe die Satzglieder in der richtigen Reihenfolge an.' : `Bilde einen <b>Aussagesatz</b>, der mit <b>„${first.t}“</b> beginnt. Tippe die Satzglieder der Reihe nach an.`;
  return { kind: 'order', sep: ' ', ph: 'Tippe die Kärtchen in der richtigen Reihenfolge an.', prompt, items: sh.map(i => lowC[i]), ord: ords[0], ordAlt: ords.slice(1),
    hint: frage ? 'Beim Fragesatz ohne Fragewort steht das Prädikat (Verb) ganz vorn, danach das Subjekt.' : 'Im Aussagesatz steht das Prädikat (Verb) immer an zweiter Stelle.',
    steps: [`<b>${b.text}</b>`, frage ? 'Prädikat vorn, dann Subjekt, Fragezeichen am Ende.' : 'Erstes Satzglied, dann das Prädikat an zweiter Stelle.'], ansText: b.text };
}
// Kleinschreibung für Kärtchen (Nomen bleiben groß)
function low1Keep(c) { const t = c.t; if (c.r === 'P') return low1(t); const w = t.split(' ')[0]; const lowFirst = /^(Am|Im|In|Um|Nach|Seit|Zwei|Den|Eine|Drei|Heute|Morgen|Abends|Bald|Jeden|Nachts|Auf|Unter|Hinter|Zum|Zur|Ins|Aus|Vom|Von|Ein|Einen|Die|Das|Der)$/.test(w); return lowFirst ? low1(t) : t; }
function gZaehl(t) {
  const b = build(t === 1 ? { z: false, o: true } : glOpts(t));
  const cnt = b.chunks.length - (b.P2 ? 1 : 0);
  const opts = ['2', '3', '4', '5'];
  return { kind: 'choice', prompt: 'Wie viele Satzglieder hat dieser Satz?' + (b.P2 ? ' (Ein zweiteiliges Prädikat zählt als ein Satzglied.)' : ''), text: satz(b.text), opts, ans: opts.indexOf(String(cnt)),
    hint: 'Umstellprobe: Was beim Umstellen zusammenbleibt, ist ein Satzglied. Zähl die Teile.',
    steps: [`${sayChunks(b)}`, `Das sind <b>${cnt}</b> Satzglieder.`] };
}
function gUmfalsch(t) {
  let b; do b = buildU({ z: true, o: true, obj: false, start: 'S' }); while (!b.chunks.some(c => (c.r === 'Z' || c.r === 'O') && c.t.split(' ').length >= 2));
  const by = r => b.chunks.find(c => c.r === r).t;
  const S0 = (SUBJ.find(s => s[1] === by('S') || s[0] === by('S')));
  const sCap = S0[0], sLow = S0[1];
  const Z = low1(by('Z')), O = low1(by('O')), P = by('P');
  const good = [`${sCap} ${P} ${Z} ${O}.`, `${cap(Z)} ${P} ${sLow} ${O}.`, `${cap(O)} ${P} ${sLow} ${Z}.`, `${cap(P)} ${sLow} ${Z} ${O}?`];
  const brk = [Z, O].filter(x => x.split(' ').length >= 2);
  const br = pick(brk), bw = br.split(' ');
  const other = br === Z ? O : Z;
  const wrong = `${cap(bw[0])} ${P} ${sLow} ${other} ${bw.slice(1).join(' ')}.`;
  const opts = shuf([...shuf(good).slice(0, 3), wrong]);
  return { kind: 'choice', prompt: `Paul hat den Satz umgestellt: ${satz(b.text)} Welcher Satz ist <b>falsch</b> umgestellt?`, opts, ans: opts.indexOf(wrong),
    hint: 'Beim Umstellen bleiben die Wörter eines Satzglieds zusammen. Prüf, ob ein Satzglied auseinandergerissen wurde.',
    steps: [`Satzglieder: ${sayChunks(b)}`, `Falsch: <b>${wrong}</b> Hier wurde „${br}“ auseinandergerissen.`] };
}

/* ================= 4. Subjekt und Prädikat (S. 28–29) ================= */
function gSubjmark(t) {
  const b = buildU(t === 1 ? { z: rnd() < 0.5, o: true, obj: rnd() < 0.5 } : { z: true, o: rnd() < 0.7, obj: rnd() < 0.5, start: t >= 3 ? pick(['Z', 'O']) : 'rnd', sep: t >= 3 && rnd() < 0.4 });
  const wi = wordIdx(b), si = b.chunks.findIndex(c => c.r === 'S');
  const sT = b.chunks[si].t;
  return { kind: 'mark', prompt: `Frag: <b>Wer oder was?</b> Tippe ${sT.split(' ').length > 1 ? 'alle Wörter des Subjekts' : 'das Subjekt'} an.`, tokens: words(b), ans: wi[si],
    hint: `Frag: „Wer oder was ${b.P} …?“ Die Antwort ist das Subjekt. Es kann aus mehreren Wörtern bestehen.`,
    steps: [`Wer oder was ${b.P}${b.P2 ? ' … ' + b.P2 : ''}? → <b>${sT}</b>`, `Das Subjekt ist <b>${sT}</b>.`] };
}
function gSubjfill(t) {
  const b = build(t === 1 ? { z: rnd() < 0.5, o: true } : { z: true, o: true, obj: rnd() < 0.5, start: t >= 3 ? pick(['Z', 'O']) : 'rnd' });
  const sT = b.chunks.find(c => c.r === 'S').t;
  const S0 = SUBJ.find(s => s[0] === sT || s[1] === sT);
  return { kind: 'fill', prompt: 'Erfrage das Subjekt mit <b>Wer oder was?</b> und schreib es auf.', text: satz(b.text), parts: ['Subjekt:', F([S0[1], S0[0]], { w: 16 })],
    hint: `Frag: „Wer oder was ${b.P}?“ Schreib die Antwort genau so, wie sie im Satz steht.`,
    steps: [`Wer oder was ${b.P}? → <b>${sT}</b>`] };
}
function gPraedmark(t) {
  const sep = t === 2 ? rnd() < 0.6 : t >= 3 ? rnd() < 0.7 : false;
  const b = buildU({ z: t >= 2 || rnd() < 0.5, o: true, obj: rnd() < 0.5, sep, start: t >= 3 ? 'rnd' : 'S' });
  const wi = wordIdx(b), ans = b.chunks.flatMap((c, i) => (c.r === 'P' || c.r === 'P2' ? wi[i] : []));
  const pT = b.P2 ? `${b.P} … ${b.P2}` : b.P;
  return { kind: 'mark', prompt: `Frag: <b>Was tut …?</b> Tippe das Prädikat an.${t >= 2 ? ' Achtung, manche Prädikate haben zwei Teile.' : ''}`, tokens: words(b), ans,
    hint: 'Das Prädikat ist immer ein Verb. Im Aussagesatz steht es an zweiter Stelle. Schau auch ans Satzende: Steht dort noch ein kleines Wort wie auf, ein, an oder mit, gehört es dazu.',
    steps: [`Was tut ${b.chunks.find(c => c.r === 'S').t}? → <b>${pT}</b>`, b.P2 ? `Zweiteiliges Prädikat: <b>${b.P}</b> und <b>${b.P2}</b> (von ${b.P2}${VSEP.find(v => v[0] === b.P || v[2] === b.P)[2]}).` : `Das Prädikat ist <b>${b.P}</b>.`] };
}
function gBestimme(t) {
  const b = build(t === 1 ? { z: rnd() < 0.5, o: true, obj: false } : { z: true, o: true, obj: false, start: 'rnd' });
  const cs = b.chunks.filter(c => c.r !== 'X');
  const right = shuf(cs.map(c => ROLE[c.r]));
  return { kind: 'match', prompt: `Bestimme die Satzglieder: ${satz(b.text)} Tippe ein Satzglied an, dann seinen Namen.`, left: cs.map(c => c.t), right, pairs: cs.map(c => right.indexOf(ROLE[c.r])),
    hint: 'Frag nach jedem Satzglied: Wer oder was? (Subjekt) · Was tut …? (Prädikat) · Wann? Seit wann? Wie lange? (Zeit) · Wo? Wohin? Woher? (Ort)',
    steps: roleText(b), ansText: cs.map(c => `${c.t} = ${ROLE[c.r]}`).join(' · ') };
}
function gFrage(t) {
  const b = build({ z: true, o: true, obj: false, start: 'S' });
  const pool = t === 1 ? ['S', 'P'] : ['S', 'P', 'Z', 'O'];
  const role = pick(pool), c = b.chunks.find(x => x.r === role);
  const html = b.chunks.map(x => (x === c ? u(x.t) : x.t)).join(' ') + b.end;
  const all = [QS, QP, 'Wann?', 'Wo?', 'Wohin?', 'Woher?', 'Seit wann?', 'Wie lange?'];
  const opts = shuf([c.q, ...shuf(all.filter(q => q !== c.q)).slice(0, 3)]);
  return { kind: 'choice', prompt: 'Mit welcher Frage findest du das unterstrichene Satzglied?', text: satz(html), opts, ans: opts.indexOf(c.q),
    hint: 'Setz die Frage vor den Satz und prüf, ob das unterstrichene Satzglied die Antwort ist.',
    steps: [`${c.r === 'P' ? `Was ${b.s[2] === 's' ? 'tut' : 'tun'} ${b.chunks.find(x => x.r === 'S').t}?` : c.q} → <b>${c.t}</b>`, `Das ist ${c.r === 'S' ? 'das Subjekt' : c.r === 'P' ? 'das Prädikat' : c.r === 'Z' ? 'eine Zeitbestimmung' : 'eine Ortsbestimmung'}.`] };
}

/* ================= 5. Zeit- und Ortsbestimmungen, Präpositionen (S. 30–31) ================= */
function gZoart(t) {
  const b = build({ z: true, o: true, obj: rnd() < 0.4, start: t >= 2 ? 'rnd' : 'S' });
  const role = pick(['Z', 'O']), c = b.chunks.find(x => x.r === role);
  const html = b.chunks.map(x => (x === c ? u(x.t) : x.t)).join(' ') + b.end;
  if (t === 1) {
    const opts = ['Zeitbestimmung', 'Ortsbestimmung'];
    return { kind: 'choice', prompt: 'Ist das unterstrichene Satzglied eine Zeit- oder eine Ortsbestimmung?', text: satz(html), opts, ans: opts.indexOf(ROLE[c.r]),
      hint: 'Zeit: Wann? Seit wann? Wie lange? · Ort: Wo? Wohin? Woher?', steps: [`${c.q} → <b>${c.t}</b>`, `Also eine <b>${ROLE[c.r]}</b>.`] };
  }
  const fam = c.r === 'Z' ? Object.values(QZ) : Object.values(QO), oth = c.r === 'Z' ? Object.values(QO) : Object.values(QZ);
  const opts = shuf([c.q, ...fam.filter(q => q !== c.q), pick(oth)]);
  return { kind: 'choice', prompt: 'Mit welcher Frage erfragst du das unterstrichene Satzglied?', text: satz(html), opts, ans: opts.indexOf(c.q),
    hint: c.r === 'Z' ? 'Es ist eine Zeitbestimmung. Zeitpunkt: Wann? Beginn: Seit wann? Dauer: Wie lange?' : 'Es ist eine Ortsbestimmung. Ort, an dem etwas ist: Wo? Ziel: Wohin? Herkunft: Woher?',
    steps: [`<b>${c.q}</b> → ${c.t}`, `${ROLE[c.r]}`] };
}
function gZomark(t) {
  const want = pick(['Z', 'O']);
  const b = buildU({ z: true, o: true, obj: rnd() < 0.5, start: t >= 2 ? 'rnd' : 'S', zt: t === 1 ? ['wann'] : null });
  const wi = wordIdx(b), i = b.chunks.findIndex(c => c.r === want), c = b.chunks[i];
  return { kind: 'mark', prompt: `Tippe alle Wörter der <b>${ROLE[want]}</b> an.`, tokens: words(b), ans: wi[i],
    hint: want === 'Z' ? 'Frag: Wann? Seit wann? Wie lange?' : 'Frag: Wo? Wohin? Woher?', steps: [`${c.q} → <b>${c.t}</b>`] };
}
function gZofill(t) {
  const want = pick(['Z', 'O']);
  const b = build({ z: true, o: true, obj: rnd() < 0.5, start: t >= 2 ? 'rnd' : 'S' });
  const c = b.chunks.find(x => x.r === want);
  const acc = [low1Keep(c), cap(c.t), c.t];
  return { kind: 'fill', prompt: `Erfrage die <b>${ROLE[want]}</b> und schreib sie auf.`, text: satz(b.text), parts: [`${c.q}`, F(acc, { w: 18 })],
    hint: want === 'Z' ? 'Frag mit Wann? Seit wann? oder Wie lange? Schreib alle Wörter des Satzglieds auf.' : 'Frag mit Wo? Wohin? oder Woher? Schreib alle Wörter des Satzglieds auf, auch das kleine Wort vorn (in, auf, nach …).',
    steps: [`${c.q} → <b>${c.t}</b>`] };
}
// Verschmolzene Präpositionen: [Satzanfang, verschmolzen, Rest, ausgeschrieben]
export const PRAEP = [
  ['Franz sitzt entspannt', 'im', 'Schaukelstuhl.', 'in dem'], ['Er wärmt sich', 'am', 'Kamin.', 'an dem'], ['Regen prasselt', 'ans', 'Fenster.', 'an das'], ['Franz ist', 'ins', 'Buch vertieft.', 'in das'],
  ['Die Katze springt', 'ins', 'Wasser.', 'in das'], ['Wir gehen', 'zum', 'Bäcker.', 'zu dem'], ['Mia fährt', 'zur', 'Schule.', 'zu der'], ['Tom kommt', 'vom', 'Sportplatz.', 'von dem'],
  ['Lena ist', 'beim', 'Zahnarzt.', 'bei dem'], ['Wir sitzen', 'am', 'Lagerfeuer.', 'an dem'], ['Die Kinder fahren', 'ans', 'Meer.', 'an das'], ['Ich gehe', 'zur', 'Post.', 'zu der'],
  ['Papa geht', 'zum', 'Training.', 'zu dem'], ['Der Frosch sitzt', 'im', 'Teich.', 'in dem'], ['Oma holt Milch', 'vom', 'Bauernhof.', 'von dem'], ['Max wartet', 'am', 'Tor.', 'an dem'],
];
const MERGE = ['im', 'am', 'ins', 'ans', 'zum', 'zur', 'vom', 'beim'];
function gPraep(t) {
  if (t >= 3) {
    const p = pick(PRAEP);
    return { kind: 'fill', prompt: 'Verschmilz Präposition und Artikel zu einem Wort.', text: satz(`${p[0]} <b>${p[3]}</b> ${p[2]}`), parts: [p[0], F([p[1]], { w: 4 }), p[2]],
      hint: 'in dem → im · an dem → am · in das → ins · an das → ans · zu dem → zum · zu der → zur · von dem → vom · bei dem → beim',
      steps: [`${p[3]} → <b>${p[1]}</b>`, `${p[0]} ${p[1]} ${p[2]}`] };
  }
  const ps = []; for (const p of shuf(PRAEP)) { if (ps.length >= (t === 1 ? 3 : 4)) break; if (!ps.some(x => x[0] === p[0])) ps.push(p); }
  const seg = [], gaps = [];
  ps.forEach((p, i) => { if (i) seg.push('<br>'); seg.push(`${p[0]} <span class="mut">(${p[3]})</span> `, { gap: i }, ` ${p[2]}`); gaps.push(p[1]); });
  const bank = shuf([...new Set([...gaps, ...shuf(MERGE.filter(m => !gaps.includes(m))).slice(0, 2)])]);
  return { kind: 'cloze', prompt: 'Setz die verschmolzene Präposition ein. In Klammern steht, woraus sie entsteht.', seg, gaps, bank,
    hint: 'in dem → im · an dem → am · in das → ins · an das → ans · zu dem → zum · zu der → zur · von dem → vom · bei dem → beim',
    steps: ps.map(p => `${p[3]} → <b>${p[1]}</b>: ${p[0]} ${p[1]} ${p[2]}`), ansText: gaps.join(' · ') };
}
function gPraepmark(t) {
  const b = buildU({ z: false, o: true, obj: rnd() < 0.5, start: t >= 2 ? 'rnd' : 'S' });
  const wi = wordIdx(b), i = b.chunks.findIndex(c => c.r === 'O');
  const prep = b.chunks[i].t.split(' ')[0];
  return { kind: 'mark', prompt: 'Tippe die <b>Präposition</b> (das Verhältniswort) an.', tokens: words(b), ans: [wi[i][0]],
    hint: 'Präpositionen leiten oft eine Ortsbestimmung ein: in, auf, unter, an, nach, aus, von, zu … oder verschmolzen: im, am, ins, zum, vom …',
    steps: [`Ortsbestimmung: ${b.chunks[i].t}`, `Präposition: <b>${prep}</b>`] };
}

/* ================= 6. Verben (Verben nennen, Personalformen, Wortfelder S. 33) ================= */
// Sätze mit *markierten* Verben. Stufe 3: mit Fallen (Nomen aus Verben: das Laufen, beim Schwimmen)
export const VSAETZE = [
  ['Der Hund *bellt und *springt über den Zaun.', 1], ['Mia *malt ein Bild.', 1], ['Die Kinder *spielen im Garten.', 1], ['Opa *liest die Zeitung und *trinkt Tee.', 1],
  ['Wir *singen ein lustiges Lied.', 1], ['Der Kater *schleicht leise durch das Gras.', 1], ['Ben *rennt schnell nach Hause.', 1], ['Die Eule *fliegt über den dunklen Wald.', 1],
  ['Lena *lacht, *tanzt und *singt.', 2], ['Der Trainer *pfeift und alle Spieler *rennen.', 2], ['Ich *schreibe einen Brief an meine Oma.', 2], ['Papa *kocht Nudeln, Mama *deckt den Tisch.', 2],
  ['Beim Schwimmen *friert Tom nie.', 3], ['Das Laufen *macht mir großen Spaß.', 3], ['Nach dem Essen *putzen wir die Zähne.', 3], ['Mein Lieblingsspiel *heißt Fangen.', 3], ['Der Lauf *dauert eine Stunde.', 3],
];
function gVerbmark(t) {
  const s = pick(VSAETZE.filter(x => (t === 1 ? x[1] === 1 : t === 2 ? x[1] <= 2 : x[1] >= 2)));
  const raw = s[0].split(' ');
  const tokens = raw.map(w => w.replace('*', ''));
  const ans = raw.map((w, i) => (w.startsWith('*') ? i : -1)).filter(i => i >= 0);
  return { kind: 'mark', prompt: `Tippe alle <b>Verben</b> an.${t >= 3 ? ' Vorsicht: Manche Wörter sehen aus wie Verben, sind aber Nomen.' : ''}`, tokens, ans,
    hint: 'Verben sagen, was jemand tut oder was passiert. Probe: Kannst du ich, du, er davor setzen (ich male, du malst)? Großgeschriebene Wörter mit der, die, das oder beim davor sind Nomen.',
    steps: [`Verben: <b>${ans.map(i => tokens[i].replace(/[.,]/g, '')).join(', ')}</b>`] };
}
export const WORTART = {
  V: ['spielen', 'laufen', 'lesen', 'schreiben', 'singen', 'fahren', 'wählen', 'erzählen', 'schlafen', 'springt', 'rennt', 'malt', 'schwimmen', 'lachen'],
  N: ['Spiel', 'Lauf', 'Buch', 'Wahl', 'Fahrer', 'Erzählung', 'Schlaf', 'Hund', 'Schule', 'Spieler', 'Angst', 'Nacht'],
  A: ['schnell', 'laut', 'müde', 'lustig', 'wählerisch', 'ängstlich', 'nächtlich', 'spannend', 'schläfrig', 'wild', 'mutig', 'leise'],
};
function gVerbwahl(t) {
  const v = pick(WORTART.V);
  const others = t === 1 ? [...shuf(WORTART.N).slice(0, 2), pick(WORTART.A)] : t === 2 ? [pick(WORTART.N), ...shuf(WORTART.A).slice(0, 2)] : shuf(WORTART.A).slice(0, 3);
  const opts = shuf([v, ...others]);
  return { kind: 'choice', prompt: 'Welches Wort ist ein <b>Verb</b>?', opts, ans: opts.indexOf(v),
    hint: 'Probe: Kannst du ich, du oder er davor setzen? Ich spiele, du spielst … Bei Nomen passt der, die, das. Adjektive beschreiben, wie etwas ist.',
    steps: [`<b>${v}</b> ist ein Verb: ${/en$/.test(v) ? 'ich ' + (v === 'lesen' ? 'lese' : v.replace(/en$/, 'e')) + ', du …' : 'er ' + v}.`] };
}
// [Personalform, Grundform, Stufe]
export const GRUNDF = [
  ['er spielt', 'spielen', 1], ['sie malt', 'malen', 1], ['du lachst', 'lachen', 1], ['wir singen', 'singen', 1], ['ihr tanzt', 'tanzen', 1], ['er kocht', 'kochen', 1], ['sie biegt', 'biegen', 1], ['er sagt', 'sagen', 1],
  ['sie läuft', 'laufen', 2], ['er liest', 'lesen', 2], ['du fährst', 'fahren', 2], ['er isst', 'essen', 2], ['sie gibt', 'geben', 2], ['er nimmt', 'nehmen', 2], ['sie schläft', 'schlafen', 2], ['du hilfst', 'helfen', 2], ['es rät', 'raten', 2],
  ['er ging', 'gehen', 3], ['sie sah', 'sehen', 3], ['wir riefen', 'rufen', 3], ['er schrie', 'schreien', 3], ['sie lief', 'laufen', 3], ['er trug', 'tragen', 3], ['ich schrieb', 'schreiben', 3], ['du warst', 'sein', 3],
];
function gGrundform(t) {
  const g = pick(GRUNDF.filter(x => x[2] === t || (t >= 3 && x[2] >= 2)));
  return { kind: 'fill', prompt: `Wie heißt die <b>Grundform</b> des Verbs?`, parts: [`${g[0]} →`, F([g[1]], { w: 10 })],
    hint: 'Die Grundform endet meistens auf -en. So steht das Verb im Wörterbuch: Frag dich „Was muss man dafür tun?“' + (g[2] >= 2 ? ' Vorsicht, manchmal ändert sich der Selbstlaut (läuft → laufen).' : ''),
    steps: [`${g[0]} → <b>${g[1]}</b>`] };
}
// [Grundform, Person, Form, Stufe]
export const PERSON = [
  ['spielen', 'du', 'spielst', 1], ['spielen', 'wir', 'spielen', 1], ['malen', 'er', 'malt', 1], ['lachen', 'ihr', 'lacht', 1], ['singen', 'ich', 'singe', 1], ['kochen', 'sie (Mehrzahl)', 'kochen', 1], ['tanzen', 'du', 'tanzt', 1],
  ['laufen', 'du', 'läufst', 2], ['laufen', 'er', 'läuft', 2], ['fahren', 'sie', 'fährt', 2], ['schlafen', 'du', 'schläfst', 2], ['lesen', 'er', 'liest', 2], ['geben', 'du', 'gibst', 2], ['helfen', 'sie', 'hilft', 2],
  ['lesen', 'du', 'liest', 3], ['essen', 'du', 'isst', 3], ['sein', 'ihr', 'seid', 3], ['sein', 'du', 'bist', 3], ['nehmen', 'er', 'nimmt', 3], ['raten', 'er', 'rät', 3], ['wissen', 'ich', 'weiß', 3],
];
function gPerson(t) {
  const p = pick(PERSON.filter(x => x[3] === t || (t >= 3 && x[3] >= 2)));
  const pro = p[1].replace(' (Mehrzahl)', '');
  return { kind: 'fill', prompt: `Bilde die <b>Personalform</b>: ${p[0]} → ${p[1]} …`, parts: [pro, F([p[2]], { w: 10 })],
    hint: 'Sprich leise: ich …, du …, er/sie/es …, wir …, ihr …, sie … Bei manchen Verben ändert sich der Selbstlaut bei du und er (fahren → du fährst).',
    steps: [`${pro} <b>${p[2]}</b>`] };
}
// Wortfelder sagen und gehen: [Satz mit ___, richtig, falsche Wahlen]
export const WFELD = [
  ['„Darf ich mitkommen?“, ___ die Katze.', 'fragte', ['antwortete', 'befahl', 'jubelte']],
  ['„Ja, gern!“, ___ der Hund.', 'antwortete', ['fragte', 'jammerte', 'befahl']],
  ['„Hilfe!“, ___ die Räuber laut.', 'riefen', ['flüsterten', 'fragten', 'murmelten']],
  ['„Ich bin so alt und müde“, ___ der Esel traurig.', 'jammerte', ['jubelte', 'fragte', 'befahl']],
  ['„Psst, sei ganz leise“, ___ der Hahn.', 'flüsterte', ['brüllte', 'jubelte', 'fragte']],
  ['„Wir haben gewonnen!“, ___ die Mannschaft.', 'jubelte', ['jammerte', 'flüsterte', 'fragte']],
  ['Der Hund ___ müde und langsam hinterher.', 'trottete', ['raste', 'stolzierte', 'sprintete']],
  ['Der Hahn ___ stolz über den Hof.', 'stolzierte', ['schlich', 'kroch', 'trottete']],
  ['Ganz leise und vorsichtig ___ die Tiere zum Fenster.', 'schlichen', ['trampelten', 'stolzierten', 'stürmten']],
  ['So schnell sie konnten, ___ die Räuber davon.', 'rannten', ['schlichen', 'trotteten', 'schlenderten']],
  ['Am Sonntag ___ Oma gemütlich durch den Park.', 'spazierte', ['raste', 'flüchtete', 'stürmte']],
];
export const FELDER = {
  gehen: ['laufen', 'schleichen', 'trotten', 'stolzieren', 'rennen', 'schlendern', 'marschieren', 'eilen', 'spazieren', 'hüpfen'],
  sagen: ['fragen', 'rufen', 'flüstern', 'schreien', 'antworten', 'jammern', 'erklären', 'brüllen', 'murmeln'],
  essen: ['speisen', 'naschen', 'schlingen', 'futtern', 'knabbern', 'mampfen'],
};
function gWortfeld(t) {
  if (t >= 2 && rnd() < 0.5) {
    const f = pick(Object.keys(FELDER)), o = pick(Object.keys(FELDER).filter(k => k !== f));
    const odd = pick(FELDER[o]);
    const opts = shuf([...shuf(FELDER[f]).slice(0, 3), odd]);
    return { kind: 'choice', prompt: `Welches Wort gehört <b>nicht</b> zum Wortfeld <b>${f}</b>?`, opts, ans: opts.indexOf(odd),
      hint: `Zu einem Wortfeld gehören Wörter mit ähnlicher Bedeutung. Welches Wort bedeutet nicht so etwas wie ${f}?`,
      steps: [`<b>${odd}</b> gehört zum Wortfeld ${o}.`] };
  }
  const w = pick(WFELD);
  const opts = shuf([w[1], ...w[2]]);
  return { kind: 'choice', prompt: 'Welches Verb passt am besten in die Lücke?', text: satz(w[0].replace('___', '<span class="blank">___</span>')), opts, ans: opts.indexOf(w[1]),
    hint: 'Lies den ganzen Satz: Wird gefragt, geantwortet, gerufen, gejammert? Geht jemand schnell, langsam, leise oder stolz?',
    steps: [`<b>${w[0].replace('___', w[1])}</b>`] };
}

/* ================= 7. Wörter mit b/p, d/t, g/k: verlängern (S. 12, 34) ================= */
// Nomen: [Wort, Artikel, Mehrzahl]; Verben: [Personalform, Grundform]; Adjektive: [Wort, Wortgruppe zum Verlängern]
export const VN = [
  ['Korb', 'der', 'Körbe'], ['Burg', 'die', 'Burgen'], ['Urlaub', 'der', 'Urlaube'], ['Held', 'der', 'Helden'], ['Hund', 'der', 'Hunde'], ['Wald', 'der', 'Wälder'], ['Kind', 'das', 'Kinder'],
  ['Rad', 'das', 'Räder'], ['Bild', 'das', 'Bilder'], ['Zwerg', 'der', 'Zwerge'], ['Berg', 'der', 'Berge'], ['Zug', 'der', 'Züge'], ['Weg', 'der', 'Wege'], ['Dieb', 'der', 'Diebe'],
  ['Kalb', 'das', 'Kälber'], ['Hand', 'die', 'Hände'], ['Land', 'das', 'Länder'], ['Kleid', 'das', 'Kleider'], ['Pferd', 'das', 'Pferde'], ['Tag', 'der', 'Tage'], ['Krug', 'der', 'Krüge'],
  ['Mond', 'der', 'Monde'], ['Freund', 'der', 'Freunde'], ['Abend', 'der', 'Abende'], ['Lied', 'das', 'Lieder'],
  ['Brot', 'das', 'Brote'], ['Hut', 'der', 'Hüte'], ['Zelt', 'das', 'Zelte'], ['Boot', 'das', 'Boote'], ['Schrank', 'der', 'Schränke'], ['Volk', 'das', 'Völker'], ['Werk', 'das', 'Werke'],
];
export const VV = [
  ['er biegt', 'biegen'], ['sie rät', 'raten'], ['du erlebst', 'erleben'], ['er sagt', 'sagen'], ['sie lobt', 'loben'], ['er klebt', 'kleben'], ['sie fragt', 'fragen'], ['er schiebt', 'schieben'],
  ['sie hebt', 'heben'], ['es liegt', 'liegen'], ['er fliegt', 'fliegen'], ['sie wiegt', 'wiegen'], ['er bleibt', 'bleiben'], ['du lebst', 'leben'], ['er trägt', 'tragen'], ['sie schreibt', 'schreiben'],
  ['er blinkt', 'blinken'], ['sie winkt', 'winken'], ['er tippt', 'tippen'],
];
export const VA = [
  ['wild', 'ein', 'wildes', 'Pferd'], ['blind', 'ein', 'blinder', 'Maulwurf'], ['wichtig', 'eine', 'wichtige', 'Arbeit'], ['gesund', 'ein', 'gesunder', 'Apfel'], ['rund', 'ein', 'runder', 'Ball'],
  ['lieb', 'ein', 'liebes', 'Kind'], ['gelb', 'ein', 'gelber', 'Bus'], ['klug', 'ein', 'kluger', 'Fuchs'], ['fremd', 'ein', 'fremder', 'Mann'], ['mutig', 'ein', 'mutiger', 'Ritter'],
  ['lustig', 'ein', 'lustiges', 'Spiel'], ['taub', 'eine', 'taube', 'Nuss'], ['laut', 'ein', 'lauter', 'Knall'], ['bunt', 'ein', 'bunter', 'Drachen'], ['stark', 'ein', 'starker', 'Wind'], ['krank', 'ein', 'kranker', 'Hase'],
];
// Kritischer Buchstabe: letzter Mitlaut, der nach dem Verlängern (b/d/g oder p/t/k) zu hören ist
const PAIR = { b: 'p', p: 'b', d: 't', t: 'd', g: 'k', k: 'g' };
function critOf(w) { for (let i = w.length - 1; i >= 0; i--) if (PAIR[w[i]]) return i; return -1; }
function crit(kind, x) {
  if (kind === 'N') return { w: x[0], i: critOf(x[0]) };
  if (kind === 'A') return { w: x[0], i: critOf(x[0]) };
  const form = x[0].split(' ')[1], L = x[1].replace(/en$/, '').slice(-1);
  return { w: form, i: form.lastIndexOf(L) };
}
const mask = (w, i) => w.slice(0, i) + '<b class="gapl">?</b>' + w.slice(i + 1);
function bpItem(t) {
  const kind = t === 1 ? 'N' : t === 2 ? pick(['N', 'V']) : pick(['N', 'V', 'A']);
  const x = pick(kind === 'N' ? VN : kind === 'V' ? VV : VA);
  return { kind, x, c: crit(kind, x) };
}
function verlText(kind, x) {
  return kind === 'N' ? `Mehrzahl: viele <b>${x[2]}</b>` : kind === 'V' ? `Grundform: <b>${x[1]}</b>` : `vor ein Nomen setzen: ${x[1]} <b>${x[2]}</b> ${x[3]}`;
}
function gBpwahl(t) {
  const { kind, x, c } = bpItem(t);
  const L = c.w[c.i], pair = [L, PAIR[L]].sort((a, b) => 'bdgptk'.indexOf(a) - 'bdgptk'.indexOf(b));
  const opts = pair;
  const shown = kind === 'V' ? `${x[0].split(' ')[0]} ${mask(c.w, c.i)}` : kind === 'N' ? `${x[1]} ${mask(c.w, c.i)}` : mask(c.w, c.i);
  return { kind: 'choice', prompt: `Welcher Buchstabe fehlt: <b>${pair[0]}</b> oder <b>${pair[1]}</b>? Verlängere das Wort!`, text: satz(shown), opts, ans: opts.indexOf(L),
    hint: kind === 'N' ? 'Nomen verlängerst du mit der Mehrzahl: ein Korb, viele Kör-be.' : kind === 'V' ? 'Verben verlängerst du mit der Grundform: er sagt, sa-gen.' : 'Adjektive setzt du vor ein Nomen: gesund, ein gesun-der Apfel.',
    steps: [verlText(kind, x), `Jetzt hörst du es deutlich: <b>${kind === 'V' ? x[0] : c.w}</b>`] };
}
function gVerlfill(t) {
  const { kind, x } = bpItem(t);
  const c = crit(kind, x);
  let parts;
  if (kind === 'N') parts = [`${mask(x[0], c.i)} – viele`, F([x[2]], { w: 9 }), `, also: ${x[1]}`, F([x[0]], { w: 8 })];
  else if (kind === 'V') { const [pro, form] = x[0].split(' '); parts = [`${pro} ${mask(form, c.i)} –`, F([x[1]], { w: 9 }), `, also: ${pro}`, F([form], { w: 8 })]; }
  else parts = [`${mask(x[0], c.i)} – ${x[1]}`, F([x[2]], { w: 9 }), `${x[3]}, also:`, F([x[0]], { w: 8 })];
  return { kind: 'fill', prompt: 'Verlängere und schreib dann das Wort richtig. Schreib wie im Beispiel.', text: kind === 'N' ? '<span class="mut">Beispiel: Bur? – viele Burgen, also: eine Burg</span>' : kind === 'V' ? '<span class="mut">Beispiel: er bie?t – biegen, also: er biegt</span>' : '<span class="mut">Beispiel: wil? – ein wildes Pferd, also: wild</span>', parts,
    hint: kind === 'N' ? 'Bilde die Mehrzahl. Nomen schreibst du groß.' : kind === 'V' ? 'Bilde die Grundform (…en). Verben schreibst du klein.' : 'Setz das Adjektiv vor das Nomen. Adjektive schreibst du klein.',
    steps: [verlText(kind, x), `Also: <b>${kind === 'V' ? x[0] : kind === 'N' ? x[1] + ' ' + x[0] : x[0]}</b>`] };
}
// Pauls Text: [Wort richtig, Pauls Fehler, Begründung]
export const FEHLW = [
  ['Land', 'Lant', 'Länder'], ['Hund', 'Hunt', 'Hunde'], ['Wald', 'Walt', 'Wälder'], ['Tag', 'Tak', 'Tage'], ['Berg', 'Berk', 'Berge'], ['Korb', 'Korp', 'Körbe'], ['Zug', 'Zuk', 'Züge'],
  ['Kind', 'Kint', 'Kinder'], ['Pferd', 'Pfert', 'Pferde'], ['Bild', 'Bilt', 'Bilder'], ['gelb', 'gelp', 'ein gelber Bus'], ['rund', 'runt', 'ein runder Ball'], ['klug', 'kluk', 'ein kluger Fuchs'],
  ['Urlaub', 'Urlaup', 'Urlaube'], ['Freund', 'Freunt', 'Freunde'], ['Möhrensalat', 'Möhrensalad', 'Salate'], ['Brot', 'Brod', 'Brote'], ['Hut', 'Hud', 'Hüte'],
];
// Sätze mit Platzhaltern {0}, {1}: werden mit Wörtern aus FEHLW gefüllt
export const FEHLS = [
  ['Oma und Opa wohnen auf dem {Land}.', 'Unser {Hund} rennt durch den {Wald}.', 'Am nächsten {Tag} steigen wir auf den {Berg}.', 'Der {Korb} steht im {Zug}.', 'Das {Kind} malt ein {Bild}.',
    'Der Sattel vom {Pferd} ist {gelb}.', 'Mein {Freund} macht {Urlaub} am Meer.', 'Zum {Brot} gibt es {Möhrensalat}.', 'Der Fuchs ist {klug} und sein {Hut} ist {rund}.'],
];
// Schwierige Wörter von S. 34 (andere Strategien), nur Stufe 3
export const FEHLX = [['Großeltern', 'Grosseltern', 'ß nach langem Selbstlaut: groß'], ['Stock', 'Stok', 'nach kurzem Selbstlaut ck'], ['Wochenende', 'wochenende', 'Nomen schreibt man groß'], ['lecker', 'leker', 'nach kurzem Selbstlaut ck'], ['liebsten', 'liepsten', 'verlängern: lieber'], ['wäre', 'were', 'ableiten: war'], ['Opa', 'opa', 'Namen und Nomen schreibt man groß']];
function paulSentence(t) {
  const s = pick(FEHLS[0]);
  const keys = [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
  const nb = Math.min(keys.length, t >= 2 ? R(1, 2) : 1);
  const bad = shuf(keys).slice(0, nb);
  let txt = s;
  for (const k of keys) { const e = FEHLW.find(x => x[0] === k); txt = txt.replace(`{${k}}`, bad.includes(k) ? e[1] : e[0]); }
  return { s, keys, bad, txt };
}
function gPaul(t) {
  let P; for (let i = 0; i < 40; i++) { P = paulSentence(t); const w = P.txt.split(' '); if (new Set(w).size === w.length) break; }
  const tokens = P.txt.split(' ');
  const badW = P.bad.map(k => FEHLW.find(x => x[0] === k)[1]);
  const ans = tokens.map((w, i) => (badW.includes(w.replace(/[.,!?]$/, '')) ? i : -1)).filter(i => i >= 0);
  return { kind: 'mark', prompt: `Paul der Patzer-Pinguin hat geschrieben. Tippe ${ans.length === 1 ? 'das falsch geschriebene Wort' : 'die falsch geschriebenen Wörter'} an.${t >= 2 ? ' (Es können auch zwei sein.)' : ''}`, tokens, ans,
    hint: 'Hörst du am Ende ein p, t oder k? Verlängere das Wort, dann hörst du, wie es wirklich geschrieben wird.',
    steps: P.bad.map(k => { const e = FEHLW.find(x => x[0] === k); return `${e[1]} → verlängern: ${e[2]} → <b>${e[0]}</b>`; }) };
}
function gPaulfix(t) {
  const useX = t >= 3 && rnd() < 0.5;
  const e = useX ? pick(FEHLX) : pick(FEHLW);
  return { kind: 'fill', prompt: `Paul schreibt <b>${e[1]}</b>. Schreib das Wort richtig.`, parts: [F([e[0]], { w: 12 })],
    hint: useX ? 'Welche Strategie hilft? Verlängern, ableiten, Groß- und Kleinschreibung, kurzer oder langer Selbstlaut?' : 'Verlängere das Wort: Mehrzahl, Grundform oder vor ein Nomen setzen.',
    steps: [useX ? e[2] : `Verlängern: ${e[2]}`, `Richtig: <b>${e[0]}</b>`] };
}

/* ================= 8. Wortfamilien (S. 24) ================= */
// Wortfamilien: [Name, Wortstamm, Mitglieder, ähnlich aussehende Fremde]
export const FAM = [
  ['wählen', 'wähl', ['Wahl', 'wählen', 'Wähler', 'auswählen', 'wählbar', 'Auswahl', 'Wählerin', 'wählerisch'], ['Wal', 'Wald', 'wackeln', 'Walze', 'wachsen', 'Wolle']],
  ['fahren', 'fahr', ['fahren', 'Fahrer', 'Fahrrad', 'Abfahrt', 'Fahrt', 'Vorfahrt', 'befahrbar', 'abfahren'], ['Farbe', 'Farn', 'fallen', 'fertig', 'Fahne']],
  ['spielen', 'spiel', ['spielen', 'Spieler', 'Spielzeug', 'verspielt', 'Spielplatz', 'mitspielen', 'Spielerin'], ['Spiegel', 'spitz', 'Spinne', 'Speise', 'spülen']],
  ['schreiben', 'schreib', ['schreiben', 'Schreibtisch', 'aufschreiben', 'Beschreibung', 'abschreiben', 'Schreibheft'], ['schreien', 'Schrank', 'Scheibe', 'Schraube']],
  ['laufen', 'lauf', ['laufen', 'Laufband', 'Anlauf', 'weglaufen', 'Waldlauf', 'Läufer'], ['laut', 'Laub', 'Laus', 'lauter']],
  ['Nacht', 'nacht', ['Nacht', 'nächtlich', 'übernachten', 'Mitternacht', 'Nachtlicht'], ['Nachtisch', 'Nachbar', 'nachher', 'nackt']],
  ['schlafen', 'schlaf', ['schlafen', 'Schlafanzug', 'einschlafen', 'ausschlafen', 'schläfrig', 'Schlafsack'], ['Schlange', 'schlau', 'Schaf', 'schlagen']],
  ['Spannung', 'spann', ['Spannung', 'spannend', 'gespannt', 'entspannen', 'anspannen'], ['Spaten', 'sparen', 'Spange', 'Spanien']],
  ['erzählen', 'erzähl', ['erzählen', 'Erzählung', 'Erzähler', 'nacherzählen', 'Erzählerin'], ['Erz', 'Zähne', 'ehrlich']],
  ['Angst', 'angst', ['Angst', 'ängstlich', 'Angsthase', 'verängstigt'], ['Angel', 'anders', 'Anfang']],
];
function gWfstreich(t) {
  const f = pick(FAM);
  const nIn = t === 1 ? 4 : 5, nOut = t === 1 ? 1 : t === 2 ? 2 : 3;
  const ins = shuf(f[2]).slice(0, nIn), outs = shuf(f[3]).slice(0, nOut);
  const tokens = shuf([...ins, ...outs]);
  const ans = tokens.map((w, i) => (outs.includes(w) ? i : -1)).filter(i => i >= 0);
  return { kind: 'mark', prompt: `Welche Wörter gehören <b>nicht</b> zur Wortfamilie <b>${f[0]}</b>? Tippe sie an.`, tokens, ans,
    hint: `Zu einer Wortfamilie gehören Wörter mit demselben Wortstamm (hier: ${f[1]}). Manche Wörter sehen nur ähnlich aus, haben aber eine ganz andere Bedeutung.`,
    steps: [`Stamm <b>${f[1]}</b>: ${ins.join(', ')}`, `Nicht dazu gehören: <b>${outs.join(', ')}</b>`] };
}
function gWfstamm(t) {
  const f = pick(FAM.filter(x => ['fahr', 'spiel', 'schreib', 'schlaf', 'spann', 'erzähl', 'wähl', 'lauf'].includes(x[1])));
  const ws = shuf(f[2].filter(w => w.toLowerCase().includes(f[1]))).slice(0, t === 1 ? 3 : 4);
  const st = f[1];
  // Falsche Wahlen: Sie stecken nicht in allen Wörtern (zu lang oder aus einer anderen Familie)
  const inAll = x => ws.every(w => w.toLowerCase().includes(x));
  const dist = shuf([...new Set([st + 'e', st + 'en', st + 'er', st + 't', ...FAM.filter(x => x !== f).map(x => x[1])])].filter(d => !inAll(d))).slice(0, 3);
  const opts = shuf([st, ...dist].map(x => '-' + x + '-'));
  return { kind: 'choice', prompt: 'Welcher <b>Wortstamm</b> steckt in allen Wörtern?', text: satz(ws.join(' · ')), opts, ans: opts.indexOf('-' + st + '-'),
    hint: 'Der Wortstamm ist der Teil, der in allen Wörtern gleich bleibt. Vorbausteine (aus-, ab-) und Endungen (-er, -en, -ung) gehören nicht dazu.',
    steps: ws.map(w => w.replace(new RegExp(st, 'i'), m => `[${m}]`)), ansText: '-' + st + '-' };
}
// Lückentexte: Lücken in [eckigen] Klammern, dazu Wörter, die nicht passen
export const WFTEXT = [
  ['„Bitte [erzähl] mir noch eine Geschichte!“, bettelte Max. „Aber nur, wenn du danach gleich [einschläfst]“, sagte Mama. Max zog seinen [Schlafanzug] an und wartete [gespannt]. Die Geschichte handelte von einer [nächtlichen] Wanderung. Max bekam keine [Angst]. „Gute [Nacht]!“, sagte Mama.', ['Erzähler', 'schläft', 'nächtlich']],
  ['Am Samstag [fahren] wir zu einem Fußballturnier. Die [Fahrt] dauert eine Stunde. Auf dem Platz warten schon die anderen [Spieler] in ihren Trikots. Der Trainer ruft: „Heute [spielt] ihr besonders gut!“', ['Fahrrad', 'spielen', 'Spielplatz']],
  ['Lena [schreibt] gern Geschichten auf. Auf ihrem [Schreibtisch] liegen viele Hefte. Abends [liest] sie ihrem Bruder daraus vor. Er findet ihre Geschichten [spannend].', ['schreiben', 'Leser', 'Spannung']],
];
function gWfcloze(t) {
  const [txt, extra] = pick(WFTEXT);
  const seg = [], gaps = [];
  txt.split(/(\[[^\]]+\])/).forEach(p => { if (/^\[/.test(p)) { seg.push({ gap: gaps.length }); gaps.push(p.slice(1, -1)); } else if (p) seg.push(p); });
  const bank = shuf([...new Set([...gaps, ...extra.slice(0, t === 1 ? 1 : t === 2 ? 2 : 3)])]);
  return { kind: 'cloze', prompt: 'Setz die Wörter aus der Wortfamilie passend ein. Achtung, es sind mehr Wörter da als Lücken.', seg, gaps, bank,
    hint: 'Lies den ganzen Satz. Passt hier ein Nomen (groß), ein Verb oder ein Adjektiv? Passt die Endung?',
    steps: [txt.replace(/\[([^\]]+)\]/g, '<b>$1</b>')], ansText: gaps.join(' · ') };
}
// Wörter bilden: [Aufgabe, Lösung]
export const WFBILD = [
  ['eine Person, die spielt: der', 'Spieler'], ['eine Person, die läuft: der', 'Läufer'], ['eine Person, die fährt: der', 'Fahrer'], ['eine Person, die schwimmt: der', 'Schwimmer'],
  ['eine Person, die malt: der', 'Maler'], ['eine Person, die erzählt: der', 'Erzähler'], ['Nomen zu erzählen (mit -ung): die', 'Erzählung'], ['Nomen zu spannend (mit -ung): die', 'Spannung'],
  ['Adjektiv zu Angst (mit -lich):', 'ängstlich'], ['Adjektiv zu Nacht (mit -lich):', 'nächtlich'], ['Verb zu Wahl:', 'wählen'], ['Verb zu Schlaf:', 'schlafen'], ['Verb zu Spiel:', 'spielen'],
  ['Nomen zu wählen (mit Vorbaustein aus-): die', 'Auswahl'], ['Nomen zu fahren (mit Vorbaustein ab-): die', 'Abfahrt'], ['Adjektiv zu fahren (mit -bar):', 'befahrbar'],
];
function gWfbilde(t) {
  const b = pick(t === 1 ? WFBILD.slice(0, 6) : t === 2 ? WFBILD.slice(0, 13) : WFBILD);
  const [desc, art] = b[0].split(':').map(x => x.trim());
  return { kind: 'fill', prompt: 'Bilde ein Wort aus derselben Wortfamilie.', text: satz(desc + ':'), parts: [...(art ? [art] : []), F([b[1]], { w: 11 })],
    hint: 'Behalte den Wortstamm und häng einen Baustein an (-er, -ung, -lich, -bar) oder setz einen davor (aus-, ab-). Nomen groß, Verben und Adjektive klein. Aus a wird manchmal ä (Angst → ängstlich).',
    steps: [`<b>${b[1]}</b>`] };
}
export const WARTEN = [
  ['Wahl', 'Nomen'], ['wählen', 'Verb'], ['wählerisch', 'Adjektiv'], ['Wähler', 'Nomen'], ['wählbar', 'Adjektiv'], ['auswählen', 'Verb'], ['Fahrer', 'Nomen'], ['befahrbar', 'Adjektiv'], ['fahren', 'Verb'],
  ['Spieler', 'Nomen'], ['spielen', 'Verb'], ['ängstlich', 'Adjektiv'], ['Angst', 'Nomen'], ['nächtlich', 'Adjektiv'], ['übernachten', 'Verb'], ['Spannung', 'Nomen'], ['spannend', 'Adjektiv'],
  ['schläfrig', 'Adjektiv'], ['einschlafen', 'Verb'], ['Erzählung', 'Nomen'], ['erzählen', 'Verb'], ['Schlafanzug', 'Nomen'],
];
function gWfart(t) {
  const w = pick(t === 1 ? WARTEN.filter(x => x[1] !== 'Adjektiv' || ['ängstlich', 'nächtlich'].includes(x[0])) : WARTEN);
  const opts = ['Nomen', 'Verb', 'Adjektiv'];
  return { kind: 'choice', prompt: `Welche Wortart ist <b>${w[0]}</b>?`, opts, ans: opts.indexOf(w[1]),
    hint: 'Nomen: der, die, das davor, groß geschrieben. Verb: ich, du, er davor (ich wähle). Adjektiv: Wie ist etwas? (ein wählerisches Kind)',
    steps: [`<b>${w[0]}</b> ist ein ${w[1]}.`] };
}

/* ================= Paket ================= */
const GEN = { sart: gSart, szeichen: gSzeichen, befehl: gBefehl, smark: gSmark, redezeichen: gRedezeichen, redepaul: gRedepaul, redeschreib: gRedeschreib, redeteil: gRedeteil,
  trenne: gTrenne, umstell: gUmstell, zaehl: gZaehl, umfalsch: gUmfalsch, subjmark: gSubjmark, subjfill: gSubjfill, praedmark: gPraedmark, bestimme: gBestimme, frage: gFrage,
  zoart: gZoart, zomark: gZomark, zofill: gZofill, praep: gPraep, praepmark: gPraepmark, verbmark: gVerbmark, verbwahl: gVerbwahl, grundform: gGrundform, person: gPerson, wortfeld: gWortfeld,
  bpwahl: gBpwahl, verlfill: gVerlfill, paul: gPaul, paulfix: gPaulfix, wfstreich: gWfstreich, wfstamm: gWfstamm, wfcloze: gWfcloze, wfbilde: gWfbilde, wfart: gWfart };
const GN = { sart: 'Satzarten erkennen', szeichen: 'Satzzeichen setzen', befehl: 'Aufforderungssätze bilden', smark: 'Satzarten finden', redezeichen: 'Doppelpunkt und Redezeichen', redepaul: 'Pauls Fehler in der wörtlichen Rede', redeschreib: 'Wörtliche Rede aufschreiben', redeteil: 'Begleitsatz und wörtliche Rede',
  trenne: 'Satzglieder trennen', umstell: 'Umstellprobe: Sätze bauen', zaehl: 'Satzglieder zählen', umfalsch: 'Falsch umgestellt?', subjmark: 'Subjekt finden', subjfill: 'Subjekt erfragen', praedmark: 'Prädikat finden (auch zweiteilig)', bestimme: 'Satzglieder bestimmen', frage: 'Die richtige Frage',
  zoart: 'Zeit oder Ort, welche Frage?', zomark: 'Zeit- und Ortsbestimmung finden', zofill: 'Zeit und Ort erfragen', praep: 'Verschmolzene Präpositionen', praepmark: 'Präpositionen finden',
  verbmark: 'Verben finden', verbwahl: 'Welches Wort ist ein Verb?', grundform: 'Grundform bilden', person: 'Personalformen', wortfeld: 'Wortfelder gehen und sagen',
  bpwahl: 'b/p, d/t, g/k: verlängern', verlfill: 'Verlängern und richtig schreiben', paul: 'Pauls Rechtschreibfehler finden', paulfix: 'Fehlerwörter richtig schreiben',
  wfstreich: 'Wer gehört nicht zur Wortfamilie?', wfstamm: 'Den Wortstamm finden', wfcloze: 'Wörter einer Familie einsetzen', wfbilde: 'Wörter bilden', wfart: 'Nomen, Verb oder Adjektiv?' };

export function make(g, sys, tier, key, seed) {
  if (seed == null) seed = newSeed();
  setSeed(seed);
  if (!GEN[g]) throw new Error('Unbekannter Generator ' + g);
  const task = GEN[g](Math.max(1, Math.min(3, tier || 1)), key);
  if (task.text === '') delete task.text;
  task.g = g; task.sys = sys; task.skill = g + ':' + sys; task.tier = tier;
  task.retryText = 'Nochmal, mit neuen Sätzen!';
  task.seed = seed; task.gen = [g, sys, tier, key || null];
  task.uid = 'u' + seed.toString(36) + g;
  return task;
}

export function answerText(t) {
  if (t.ansText) return t.ansText;
  if (t.kind === 'choice') return t.opts[t.ans];
  if (t.kind === 'order') return t.ord.map(i => t.items[i]).join(' ');
  if (t.kind === 'mark') return t.ans.map(i => t.tokens[i]).join(' | ');
  if (t.kind === 'cloze') return t.gaps.join(' · ');
  if (t.kind === 'split') { const out = []; let cur = []; t.words.forEach((w, i) => { cur.push(w); if (t.ans.includes(i) || i === t.words.length - 1) { out.push(cur.join(' ')); cur = []; } }); return out.join(' | '); }
  if (t.kind === 'fill') return t.parts.filter(isF).map(p => p.acc[0]).join(' · ');
  return '';
}

// Level: Training (Stufe 1 bis 2) und Knobel (Stufe 3). Kurz gehalten, weil bis zur Arbeit nur zwei Übungstage bleiben.
const L = (name, story, mix, knobel) => ({ name, story, mix, knobel: !!knobel, sub: knobel ? 'Knobelstufe' : 'Stufe 1–2: Grundlagen und Training' });
export const PACK = {
  id: 'deutsch-grammatik',
  subject: 'deutsch',
  title: 'Grammatik-Probe',
  short: 'Grammatik',
  sub: 'Satzarten · wörtliche Rede · Satzglieder · Subjekt und Prädikat · Zeit und Ort · Verben · b/p d/t g/k · Wortfamilien',
  villain: 'Dornen-Wirrwarr',
  prolog: 'Im Farntal der Wörter ist alles durcheinander. Sätze liegen zerbrochen zwischen den Farnen, Satzzeichen sind verschwunden, und Paul der Patzer-Pinguin schreibt fröhlich Hunt statt Hund. Die Eule landet auf einem Stein. „{hero}, bald kommt die Prüfung. Bring die Sätze wieder in Ordnung. Glied für Glied.“',
  make, answerText,
  skillName: k => GN[k.split(':')[0]] || k,
  care: [['redepaul', 'rede', 2], ['paul', 'verl', 2], ['umfalsch', 'glieder', 3], ['paulfix', 'verl', 2], ['redepaul', 'rede', 1]],
  quick: [['sart', 'satzarten'], ['zoart', 'zeitort'], ['bpwahl', 'verl'], ['wfart', 'wf'], ['frage', 'subpra']],
  sections: [
    { id: 'satzarten', topic: 'Satzarten', name: 'Die drei Rufe', sub: 'Aussagesatz, Fragesatz, Aufforderungssatz (Zebra S. 25)', col: '#ffd25a', attack: 'Dreifachruf', gear: 'Ruf-Muschel',
      story: 'Am Eingang des Tals hallen Rufe zwischen den Felsen: Manche erzählen, manche fragen, manche befehlen. Der Wirrwarr hat ihre Satzzeichen gestohlen.',
      lv: [
        L('Echos im Farn', 'Die Eule: „Hör auf den Anfang. W-Wort? Verb mit du? Befehlsform? Dann weißt du, was für ein Satz das ist.“', [['sart', 'satzarten', 1, 2], ['szeichen', 'satzarten', 1, 2], ['befehl', 'satzarten', 1, 2], ['smark', 'satzarten', 2, 1], ['sart', 'satzarten', 2, 1]]),
        L('Knobel: Verb ganz vorn', 'Kommst du? Komm! Beide fangen mit dem Verb an. Nur einer fragt.', [['sart', 'satzarten', 3, 2], ['befehl', 'satzarten', 3, 2], ['smark', 'satzarten', 3, 1], ['szeichen', 'satzarten', 3, 1]], 1),
      ] },
    { id: 'rede', topic: 'Wörtliche Rede', name: 'Die sprechenden Steine', sub: 'Begleitsatz, Doppelpunkt, Redezeichen (Zebra S. 26)', col: '#2fa8c8', attack: 'Steinstimme',
      story: 'Zwischen den Farnen stehen Steine, die sprechen können. Aber nur, wenn man ihre Worte richtig aufschreibt.',
      lv: [
        L('Wer spricht?', 'Begleitsatz, Doppelpunkt, unten, Rede, Satzzeichen, oben. Sechs Schritte, jedes Mal.', [['redeteil', 'rede', 1, 1], ['redezeichen', 'rede', 1, 2], ['redepaul', 'rede', 1, 1], ['redeschreib', 'rede', 1, 1], ['redezeichen', 'rede', 2, 1], ['redeschreib', 'rede', 2, 1]]),
        L('Knobel: Pauls Gespräche', 'Paul hat ein ganzes Gespräch mitgeschrieben. Natürlich schlampig.', [['redepaul', 'rede', 3, 2], ['redeschreib', 'rede', 3, 2], ['redezeichen', 'rede', 3, 2]], 1),
      ] },
    { id: 'glieder', topic: 'Satzglieder', name: 'Die Brücke der Glieder', sub: 'Umstellprobe und Satzglieder trennen (Zebra S. 27)', col: '#ff7a1a', attack: 'Gliederschnitt',
      story: 'Eine Hängebrücke aus Wortplanken. Jede Planke ist ein Satzglied. Wer sie falsch zerschneidet, fällt ins Farnmeer.',
      lv: [
        L('Planken schneiden', 'Stell den Satz in Gedanken um. Was zusammenbleibt, ist eine Planke.', [['trenne', 'glieder', 1, 2], ['umstell', 'glieder', 1, 2], ['zaehl', 'glieder', 1, 1], ['trenne', 'glieder', 2, 1], ['umstell', 'glieder', 2, 1]]),
        L('Knobel: Die lange Brücke', 'Längere Sätze, zweiteilige Prädikate und Fragesätze. Und Paul hat schon wieder umgebaut.', [['trenne', 'glieder', 3, 2], ['umstell', 'glieder', 3, 2], ['umfalsch', 'glieder', 3, 1], ['zaehl', 'glieder', 3, 1]], 1),
      ] },
    { id: 'subpra', topic: 'Subjekt und Prädikat', name: 'Der Wurzelthron', sub: 'Wer oder was? Was tut …? Auch zweiteilige Prädikate (Zebra S. 28–29)', col: '#3fbf5f', attack: 'Wurzelgriff',
      story: 'Unter der ältesten Eiche des Tals steht ein Thron aus Wurzeln. Zwei Wächter bewachen ihn: das Subjekt und das Prädikat. Jeder Satz braucht beide.',
      lv: [
        L('Die zwei Wächter', 'Wer oder was? Das ist das Subjekt. Was tut …? Das ist das Prädikat.', [['subjmark', 'subpra', 1, 2], ['praedmark', 'subpra', 1, 1], ['subjfill', 'subpra', 1, 1], ['praedmark', 'subpra', 2, 1], ['frage', 'subpra', 1, 1], ['bestimme', 'subpra', 1, 1]]),
        L('Knobel: Geteilte Wächter', 'Manche Prädikate teilen sich: „Mama packt das Geschenk ein.“ Beide Teile gehören dazu.', [['praedmark', 'subpra', 3, 2], ['subjmark', 'subpra', 3, 2], ['bestimme', 'subpra', 3, 1], ['frage', 'subpra', 3, 1]], 1),
      ] },
    { id: 'zeitort', topic: 'Zeit und Ort', name: 'Der Sonnenpfad', sub: 'Zeit- und Ortsbestimmungen, Präpositionen (Zebra S. 30–31)', col: '#9b6bd6', attack: 'Sonnensprung',
      story: 'Der Pfad durchs Tal führt an einer Sonnenuhr vorbei. Wer sie liest, weiß wann. Wer die Wegweiser liest, weiß wo.',
      lv: [
        L('Sonnenuhr und Wegweiser', 'Wann? Seit wann? Wie lange? Das ist Zeit. Wo? Wohin? Woher? Das ist Ort.', [['zoart', 'zeitort', 1, 2], ['zomark', 'zeitort', 1, 1], ['zofill', 'zeitort', 1, 1], ['zoart', 'zeitort', 2, 1], ['praep', 'zeitort', 1, 1], ['praepmark', 'zeitort', 1, 1]]),
        L('Knobel: Verschmolzene Wege', 'in dem wird im, zu der wird zur. Die Wegweiser sind verschmolzen.', [['zoart', 'zeitort', 3, 2], ['praep', 'zeitort', 3, 2], ['zofill', 'zeitort', 3, 1], ['praepmark', 'zeitort', 3, 1]], 1),
      ] },
    { id: 'verben', topic: 'Verben', name: 'Die Tänzer im Nebel', sub: 'Verben erkennen, Grundform, Personalform, Wortfelder (Zebra S. 33)', col: '#ff6b57', attack: 'Nebeltanz',
      story: 'Im Nebel bewegen sich Gestalten: Sie rennen, schleichen, flüstern, rufen. Es sind die Verben. Ohne sie steht im Tal alles still.',
      lv: [
        L('Was tut sich?', 'Verben sagen, was jemand tut. Probe: ich …, du …, er …', [['verbmark', 'verben', 1, 2], ['verbwahl', 'verben', 1, 1], ['grundform', 'verben', 1, 1], ['person', 'verben', 1, 1], ['wortfeld', 'verben', 1, 1], ['grundform', 'verben', 2, 1]]),
        L('Knobel: Verkleidete Verben', 'Das Laufen, beim Schwimmen: Hier verkleiden sich Verben als Nomen.', [['verbmark', 'verben', 3, 2], ['person', 'verben', 3, 1], ['grundform', 'verben', 3, 1], ['wortfeld', 'verben', 3, 2]], 1),
      ] },
    { id: 'verl', topic: 'b/p, d/t, g/k', name: 'Die Echo-Höhle', sub: 'Wörter verlängern (Zebra S. 12 und 34)', col: '#d9e05a', attack: 'Echoschrei',
      story: 'In der Echo-Höhle klingt jedes Wortende hart: Hunt, Walt, Berk. Erst wenn du ein Wort verlängerst, antwortet das Echo mit der Wahrheit.',
      lv: [
        L('Das Echo', 'Hörst du p, t oder k am Ende? Verlängere! Mehrzahl, Grundform oder vor ein Nomen.', [['bpwahl', 'verl', 1, 2], ['verlfill', 'verl', 1, 1], ['bpwahl', 'verl', 2, 1], ['verlfill', 'verl', 2, 1], ['paul', 'verl', 1, 1]]),
        L('Knobel: Pauls Höhlenbuch', 'Paul hat ein Höhlenbuch geschrieben. Darin stecken alle Fallen, auch ein paar ganz neue.', [['bpwahl', 'verl', 3, 2], ['verlfill', 'verl', 3, 1], ['paul', 'verl', 3, 1], ['paulfix', 'verl', 3, 2]], 1),
      ] },
    { id: 'wf', topic: 'Wortfamilien', name: 'Der Stammbaum', sub: 'Wortstämme und Wortfamilien (Zebra S. 24)', col: '#36f08a', attack: 'Stammhieb',
      story: 'Mitten im Tal wächst ein Baum, an dessen Ästen Wörter hängen. Jeder Ast ist eine Familie. Der Wirrwarr hat fremde Wörter dazwischengeschmuggelt.',
      lv: [
        L('Fremde am Ast', 'Gleicher Stamm, gleiche Familie. Wal und Wald sehen nur so aus wie Wahl.', [['wfstreich', 'wf', 1, 2], ['wfstamm', 'wf', 1, 1], ['wfart', 'wf', 1, 1], ['wfbilde', 'wf', 1, 1], ['wfcloze', 'wf', 1, 1]]),
        L('Knobel: Die ganze Familie', 'Nachtisch hat nichts mit Nacht zu tun. Wer das sieht, ist schwer zu täuschen.', [['wfstreich', 'wf', 3, 2], ['wfbilde', 'wf', 3, 2], ['wfcloze', 'wf', 3, 1], ['wfart', 'wf', 3, 1]], 1),
      ] },
  ],
  boss: { name: 'Dornen-Wirrwarr', minutes: 20,
    intro: 'Am Ende des Tals wuchert ein Dickicht aus Ranken, durchwachsen mit zerrissenen Sätzen. Ein gelbes Auge öffnet sich. „Ich mache aus Hund Hunt, {hero}. Und deine Sätze zerschneide ich, wo es mir passt.“',
    tasks: [['sart', 'satzarten', 2], ['befehl', 'satzarten', 2], ['redezeichen', 'rede', 2], ['redeschreib', 'rede', 2], ['trenne', 'glieder', 2], ['umstell', 'glieder', 2], ['subjmark', 'subpra', 2], ['praedmark', 'subpra', 2], ['zoart', 'zeitort', 2], ['praep', 'zeitort', 2], ['verbmark', 'verben', 2], ['verlfill', 'verl', 2], ['paul', 'verl', 2], ['wfstreich', 'wf', 2]] },
  sheet: () => {
    const rule = (t, b) => `<section class="pn"><h3>${t}</h3>${b}</section>`;
    return [
      rule('Satzarten', '<p><b>Aussagesatz</b>: erzählt etwas. Am Ende ein Punkt. <i>Heute gibt es Suppe.</i><br><b>Fragesatz</b>: fragt etwas. Beginnt mit einem Fragewort (Wer? Was? Wie? Wann? …) oder mit dem Verb. Am Ende ein Fragezeichen. <i>Kommst du mit?</i><br><b>Aufforderungssatz</b>: fordert auf. Das Verb steht vorn in der Befehlsform. Am Ende ein Ausrufezeichen. <i>Pack deine Tasche!</i></p><p>Befehlsform: pack(e), komm(e), geh(e) · besondere: lies, gib, nimm, hilf, iss, sprich, wirf</p>'),
      rule('Wörtliche Rede', '<p>Der <b>Begleitsatz</b> sagt, wer spricht. Steht er vorn, folgt ein <b>Doppelpunkt</b>. Was gesprochen wird, ist die <b>wörtliche Rede</b>: Am Anfang stehen die Redezeichen unten, am Ende oben.</p><p class="satz">Tim fragt: „Wollen wir ins Schwimmbad gehen?“</p><p>Das Satzzeichen der Rede (. ? !) steht <b>vor</b> den Redezeichen oben.</p>'),
      rule('Satzglieder', '<p>Ein Satz besteht aus Satzgliedern. Mit der <b>Umstellprobe</b> findest du sie: Wörter, die beim Umstellen zusammenbleiben, sind ein Satzglied.</p><p class="satz">Jeden Sommer | schwimmen | wir | im See.<br>Wir | schwimmen | jeden Sommer | im See.</p>'),
      rule('Subjekt und Prädikat', '<p><b>Subjekt</b>: Wer oder was? <i>Franz frisst Gras. Wer oder was frisst Gras? Franz.</i><br><b>Prädikat</b>: Was tut …? Immer ein Verb, im Aussagesatz an 2. Stelle. <i>Tom liest ein Buch. Was tut Tom? liest.</i></p><p>Zweiteiliges Prädikat: <i>Ich <b>räume</b> mein Zimmer <b>auf</b>.</i> (aufräumen)</p>'),
      rule('Zeit und Ort', '<p><b>Zeitbestimmung</b>: Wann? Seit wann? Wie lange? <i>um sieben Uhr, seit gestern, zwei Stunden</i><br><b>Ortsbestimmung</b>: Wo? Woher? Wohin? <i>auf der Wiese, aus seiner Höhle, ins Bett</i></p><p>Präpositionen: in, an, auf, unter, zu, aus, von, nach … Verschmolzen: in dem → im, an dem → am, in das → ins, an das → ans, zu dem → zum, zu der → zur, von dem → vom, bei dem → beim</p>'),
      rule('Verben', '<p>Verben sagen, was jemand tut oder was passiert. Probe: ich …, du …, er … <br>Grundform: laufen · Personalform: ich laufe, du läufst, er läuft, wir laufen, ihr lauft, sie laufen</p><p>Wortfeld <b>sagen</b>: fragen, antworten, rufen, flüstern, schreien, jammern · Wortfeld <b>gehen</b>: laufen, rennen, schleichen, trotten, stolzieren</p><p>Vorsicht: <i>das Laufen, beim Schwimmen</i> sind Nomen.</p>'),
      rule('b/p, d/t, g/k', '<p>Hörst du am Ende p, t oder k? <b>Verlängere</b> das Wort!<br>Nomen: Mehrzahl bilden. <i>Korb – viele Körbe</i><br>Verben: Grundform bilden. <i>er sagt – sagen</i><br>Adjektive: vor ein Nomen setzen. <i>gesund – ein gesunder Apfel</i></p>'),
      rule('Wortfamilien', '<p>Wörter mit demselben <b>Wortstamm</b> bilden eine Wortfamilie: <i>Wahl, wählen, Wähler, auswählen, wählbar</i>. Aus a kann ä werden. Vorsicht vor Wörtern, die nur ähnlich aussehen: <i>Wal, Wald</i> gehören nicht dazu.</p><p>Bausteine: aus-, ab-, ver- vorn · -er, -ung, -lich, -bar, -isch hinten</p>'),
      rule('Kontroll-Blick (gegen Paul)', '<ol class="steps"><li>Satzzeichen am Ende: . ? oder !</li><li>Wörtliche Rede: Doppelpunkt, unten, oben, Satzzeichen vor den Redezeichen oben.</li><li>Prädikat: Gibt es am Satzende noch einen zweiten Teil (auf, ein, an)?</li><li>Wortende p, t, k? Verlängern!</li><li>Nomen groß, Verben und Adjektive klein.</li></ol>'),
    ].join('');
  },
};
export default PACK;
