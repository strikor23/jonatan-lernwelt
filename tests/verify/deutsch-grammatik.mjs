// Unabhängiges Nachprüfen für das Paket „Grammatik-Probe“ (Deutsch).
// Gelesen wird nur, was das Kind sieht; die richtige Antwort wird mit eigenen Tabellen und Regeln neu bestimmt.
import { strip } from '../lib/quantity.mjs';
import { checkField } from '../../js/core/check.js';

const T_ = s => strip(String(s ?? '')).replace(/\s+/g, ' ').trim();
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const fields = t => (t.parts || []).filter(p => p && typeof p === 'object');

/* ---------- eigene Tabellen (bewusst nicht aus dem Paket importiert) ---------- */
const PH = new Map();
const add = (role, list) => list.forEach(x => PH.set(lc1(x), role));
add('S', ['Franz', 'Mia', 'der König', 'meine Tante', 'ein Frosch', 'unser Trainer', 'die alte Eule', 'der kleine Hund', 'Opa', 'mein Bruder', 'wir', 'die Kinder', 'meine Freunde', 'Oma und Opa']);
add('P', ['liest', 'lesen', 'spielt', 'spielen', 'singt', 'singen', 'malt', 'malen', 'kocht', 'kochen', 'schläft', 'schlafen', 'frühstückt', 'frühstücken', 'tanzt', 'tanzen', 'turnt', 'turnen',
  'träumt', 'träumen', 'schreibt', 'schreiben', 'strickt', 'stricken', 'geht', 'gehen', 'fährt', 'fahren', 'läuft', 'laufen', 'fliegt', 'fliegen', 'rennt', 'rennen', 'reitet', 'reiten', 'kommt', 'kommen',
  'räumt', 'räumen', 'packt', 'packen', 'kauft', 'kaufen', 'steht', 'stehen', 'ruft', 'rufen', 'holt', 'holen']);
add('P2', ['auf', 'ein', 'an', 'ab', 'mit', 'vorbei']);
const ZQ = {}, OQ = {};
const zt = (q, l) => l.forEach(x => { ZQ[x] = q; PH.set(x, 'Z'); });
zt('Wann?', ['heute', 'morgen', 'am Montag', 'nach der Schule', 'um acht Uhr', 'abends', 'im Sommer', 'jeden Morgen', 'bald', 'am Wochenende', 'nachts']);
zt('Seit wann?', ['seit gestern', 'seit einer Woche', 'seit Montag', 'seit dem Frühling']);
zt('Wie lange?', ['zwei Stunden', 'den ganzen Tag', 'eine halbe Stunde', 'drei Tage lang']);
const ot = (q, l) => l.forEach(x => { OQ[x] = q; PH.set(x, 'O'); });
ot('Wo?', ['im Garten', 'in der Küche', 'auf dem Sportplatz', 'im Wald', 'am See', 'in der Schule', 'unter dem Baum', 'auf der Wiese', 'im Schwimmbad', 'in der Badewanne', 'hinter dem Haus']);
ot('Wohin?', ['in die Stadt', 'in den Wald', 'nach Hause', 'zum See', 'ins Kino', 'auf den Sportplatz', 'nach Berlin', 'zur Schule']);
ot('Woher?', ['aus dem Wald', 'aus der Schule', 'vom Sportplatz', 'aus der Stadt', 'von der Arbeit', 'aus dem Kino']);
add('X', ['ein Buch', 'einen Comic', 'die Zeitung', 'Fußball', 'Schach', 'Karten', 'ein Lied', 'ein Bild', 'eine Suppe', 'Nudeln', 'einen Brief', 'einen Schal', 'das Zimmer', 'den Keller',
  'das Geschenk', 'die Tasche', 'den Trainer', 'die Lehrerin', 'das Paket', 'den Schlüssel']);
const PREP = new Set(['in', 'im', 'ins', 'auf', 'am', 'an', 'unter', 'hinter', 'nach', 'zum', 'zur', 'aus', 'vom', 'von']);

// Satz in Satzglieder zerlegen: längste bekannte Wortgruppe zuerst. null, wenn es nicht aufgeht.
function segment(text) {
  const ws = T_(text).replace(/[.?!]$/, '').split(' ');
  const out = []; let i = 0;
  while (i < ws.length) {
    let hit = null;
    for (let n = Math.min(4, ws.length - i); n >= 1; n--) { const ph = lc1(ws.slice(i, i + n).join(' ')); if (PH.has(ph)) { hit = { t: ws.slice(i, i + n).join(' '), r: PH.get(ph), from: i, n }; break; } }
    if (!hit) return null;
    out.push(hit); i += hit.n;
  }
  return out;
}
const roles = seg => seg.map(s => s.r);
// Gültiger Aussage- oder Fragesatz: genau ein Subjekt und Prädikat; Aussagesatz: Prädikat an 2. Stelle; Frage: Prädikat vorn
function validSentence(text) {
  const seg = segment(text); if (!seg) return false;
  const r = roles(seg); const q = /\?$/.test(T_(text));
  if (r.filter(x => x === 'S').length !== 1 || r.filter(x => x === 'P').length !== 1) return false;
  if (q) return r[0] === 'P' && r[1] === 'S';
  if (r[1] !== 'P') return false;
  if (r[0] !== 'S' && r[2] !== 'S') return false;
  return /^[A-ZÄÖÜ]/.test(T_(text));
}
const cutsFromSeg = seg => seg.slice(0, -1).map(s => s.from + s.n - 1);

// Satzarten nach Regeln
const FW = ['Wer', 'Was', 'Wie', 'Wann', 'Wo', 'Warum', 'Wohin', 'Woher'];
const IMP = new Set(['Pack', 'Packe', 'Putz', 'Putze', 'Komm', 'Hör', 'Gib', 'Lies', 'Wasch', 'Sei', 'Räum', 'Hilf', 'Bitte']);
function satzart(s) {
  const w = T_(s).replace(/ …$/, '').replace(/[.?!]$/, '').split(' ');
  if (FW.includes(w[0])) return 'F';
  if (IMP.has(w[0])) return 'B';
  if (['du', 'es', 'das'].includes(w[1])) return 'F';
  return 'A';
}
const MARK = { A: '.', F: '?', B: '!' }, ART = { A: 'Aussagesatz', F: 'Fragesatz', B: 'Aufforderungssatz' };
const BEF = { packen: ['Pack', 'Packe'], putzen: ['Putz', 'Putze'], waschen: ['Wasch', 'Wasche'], gehen: ['Geh', 'Gehe'], holen: ['Hol', 'Hole'], kommen: ['Komm', 'Komme'], machen: ['Mach', 'Mache'],
  spielen: ['Spiel', 'Spiele'], räumen: ['Räum', 'Räume'], schreiben: ['Schreib', 'Schreibe'], trinken: ['Trink', 'Trinke'], lesen: ['Lies'], geben: ['Gib'], nehmen: ['Nimm'], helfen: ['Hilf'],
  essen: ['Iss'], sprechen: ['Sprich'], vergessen: ['Vergiss'], werfen: ['Wirf'] };
const REDE_OK = /^[A-ZÄÖÜ][^:„“"]*: „[^„“]+[.?!]“$/;
const MERGE = { 'in dem': 'im', 'an dem': 'am', 'in das': 'ins', 'an das': 'ans', 'zu dem': 'zum', 'zu der': 'zur', 'von dem': 'vom', 'bei dem': 'beim' };
const VFORM = new Set(['bellt', 'springt', 'malt', 'spielen', 'liest', 'trinkt', 'singen', 'schleicht', 'rennt', 'fliegt', 'lacht', 'tanzt', 'singt', 'pfeift', 'rennen', 'schreibe', 'kocht', 'deckt', 'friert', 'macht', 'putzen', 'heißt', 'dauert']);
const WVERB = new Set(['spielen', 'laufen', 'lesen', 'schreiben', 'singen', 'fahren', 'wählen', 'erzählen', 'schlafen', 'springt', 'rennt', 'malt', 'schwimmen', 'lachen']);
const GF = { 'er spielt': 'spielen', 'sie malt': 'malen', 'du lachst': 'lachen', 'wir singen': 'singen', 'ihr tanzt': 'tanzen', 'er kocht': 'kochen', 'sie biegt': 'biegen', 'er sagt': 'sagen', 'sie läuft': 'laufen',
  'er liest': 'lesen', 'du fährst': 'fahren', 'er isst': 'essen', 'sie gibt': 'geben', 'er nimmt': 'nehmen', 'sie schläft': 'schlafen', 'du hilfst': 'helfen', 'es rät': 'raten', 'er ging': 'gehen', 'sie sah': 'sehen',
  'wir riefen': 'rufen', 'er schrie': 'schreien', 'sie lief': 'laufen', 'er trug': 'tragen', 'ich schrieb': 'schreiben', 'du warst': 'sein' };
const PF = { 'spielen du': 'spielst', 'spielen wir': 'spielen', 'malen er': 'malt', 'lachen ihr': 'lacht', 'singen ich': 'singe', 'kochen sie': 'kochen', 'tanzen du': 'tanzt', 'laufen du': 'läufst', 'laufen er': 'läuft',
  'fahren sie': 'fährt', 'schlafen du': 'schläfst', 'lesen er': 'liest', 'geben du': 'gibst', 'helfen sie': 'hilft', 'lesen du': 'liest', 'essen du': 'isst', 'sein ihr': 'seid', 'sein du': 'bist', 'nehmen er': 'nimmt', 'raten er': 'rät', 'wissen ich': 'weiß' };
const WF_ANS = { 'Darf ich mitkommen': 'fragte', 'Ja, gern': 'antwortete', 'Hilfe': 'riefen', 'Ich bin so alt': 'jammerte', 'Psst': 'flüsterte', 'gewonnen': 'jubelte', 'müde und langsam': 'trottete', 'stolz über': 'stolzierte', 'leise und vorsichtig': 'schlichen', 'So schnell': 'rannten', 'gemütlich': 'spazierte' };
const FELD = { gehen: ['laufen', 'schleichen', 'trotten', 'stolzieren', 'rennen', 'schlendern', 'marschieren', 'eilen', 'spazieren', 'hüpfen'], sagen: ['fragen', 'rufen', 'flüstern', 'schreien', 'antworten', 'jammern', 'erklären', 'brüllen', 'murmeln'], essen: ['speisen', 'naschen', 'schlingen', 'futtern', 'knabbern', 'mampfen'] };
// Richtige Schreibweisen für b/p, d/t, g/k (eigene Liste) und ihre Verlängerung
const RIGHT = new Set(['Korb', 'Burg', 'Urlaub', 'Held', 'Hund', 'Wald', 'Kind', 'Rad', 'Bild', 'Zwerg', 'Berg', 'Zug', 'Weg', 'Dieb', 'Kalb', 'Hand', 'Land', 'Kleid', 'Pferd', 'Tag', 'Krug', 'Mond', 'Freund', 'Abend', 'Lied',
  'Brot', 'Hut', 'Zelt', 'Boot', 'Schrank', 'Volk', 'Werk', 'biegt', 'rät', 'erlebst', 'sagt', 'lobt', 'klebt', 'fragt', 'schiebt', 'hebt', 'liegt', 'fliegt', 'wiegt', 'bleibt', 'lebst', 'trägt', 'schreibt', 'blinkt', 'winkt', 'tippt',
  'wild', 'blind', 'wichtig', 'gesund', 'rund', 'lieb', 'gelb', 'klug', 'fremd', 'mutig', 'lustig', 'taub', 'laut', 'bunt', 'stark', 'krank']);
const PLURAL = { Korb: 'Körbe', Burg: 'Burgen', Urlaub: 'Urlaube', Held: 'Helden', Hund: 'Hunde', Wald: 'Wälder', Kind: 'Kinder', Rad: 'Räder', Bild: 'Bilder', Zwerg: 'Zwerge', Berg: 'Berge', Zug: 'Züge', Weg: 'Wege', Dieb: 'Diebe',
  Kalb: 'Kälber', Hand: 'Hände', Land: 'Länder', Kleid: 'Kleider', Pferd: 'Pferde', Tag: 'Tage', Krug: 'Krüge', Mond: 'Monde', Freund: 'Freunde', Abend: 'Abende', Lied: 'Lieder', Brot: 'Brote', Hut: 'Hüte', Zelt: 'Zelte', Boot: 'Boote',
  Schrank: 'Schränke', Volk: 'Völker', Werk: 'Werke' };
const INF = { biegt: 'biegen', rät: 'raten', erlebst: 'erleben', sagt: 'sagen', lobt: 'loben', klebt: 'kleben', fragt: 'fragen', schiebt: 'schieben', hebt: 'heben', liegt: 'liegen', fliegt: 'fliegen', wiegt: 'wiegen',
  bleibt: 'bleiben', lebst: 'leben', trägt: 'tragen', schreibt: 'schreiben', blinkt: 'blinken', winkt: 'winken', tippt: 'tippen' };
const PAULW = { Lant: 'Land', Hunt: 'Hund', Walt: 'Wald', Tak: 'Tag', Berk: 'Berg', Korp: 'Korb', Zuk: 'Zug', Kint: 'Kind', Pfert: 'Pferd', Bilt: 'Bild', gelp: 'gelb', runt: 'rund', kluk: 'klug', Urlaup: 'Urlaub',
  Freunt: 'Freund', Möhrensalad: 'Möhrensalat', Brod: 'Brot', Hud: 'Hut', Grosseltern: 'Großeltern', Stok: 'Stock', wochenende: 'Wochenende', leker: 'lecker', liepsten: 'liebsten', were: 'wäre', opa: 'Opa' };
const FAMS = {
  'wählen': ['Wahl', 'wählen', 'Wähler', 'auswählen', 'wählbar', 'Auswahl', 'Wählerin', 'wählerisch'], 'fahren': ['fahren', 'Fahrer', 'Fahrrad', 'Abfahrt', 'Fahrt', 'Vorfahrt', 'befahrbar', 'abfahren'],
  'spielen': ['spielen', 'Spieler', 'Spielzeug', 'verspielt', 'Spielplatz', 'mitspielen', 'Spielerin'], 'schreiben': ['schreiben', 'Schreibtisch', 'aufschreiben', 'Beschreibung', 'abschreiben', 'Schreibheft'],
  'laufen': ['laufen', 'Laufband', 'Anlauf', 'weglaufen', 'Waldlauf', 'Läufer'], 'Nacht': ['Nacht', 'nächtlich', 'übernachten', 'Mitternacht', 'Nachtlicht'],
  'schlafen': ['schlafen', 'Schlafanzug', 'einschlafen', 'ausschlafen', 'schläfrig', 'Schlafsack'], 'Spannung': ['Spannung', 'spannend', 'gespannt', 'entspannen', 'anspannen'],
  'erzählen': ['erzählen', 'Erzählung', 'Erzähler', 'nacherzählen', 'Erzählerin'], 'Angst': ['Angst', 'ängstlich', 'Angsthase', 'verängstigt'] };
const CLOZE = { 'bettelte Max': 'erzähl|einschläfst|Schlafanzug|gespannt|nächtlichen|Angst|Nacht', 'Fußballturnier': 'fahren|Fahrt|Spieler|spielt', 'Geschichten auf': 'schreibt|Schreibtisch|liest|spannend' };
const BILD = { 'die spielt': 'Spieler', 'die läuft': 'Läufer', 'die fährt': 'Fahrer', 'die schwimmt': 'Schwimmer', 'die malt': 'Maler', 'die erzählt': 'Erzähler', 'zu erzählen': 'Erzählung', 'zu spannend': 'Spannung',
  'zu Angst': 'ängstlich', 'zu Nacht': 'nächtlich', 'zu Wahl': 'wählen', 'zu Schlaf': 'schlafen', 'zu Spiel': 'spielen', 'zu wählen': 'Auswahl', 'Nomen zu fahren': 'Abfahrt', 'Adjektiv zu fahren': 'befahrbar' };
const WART = { N: ['Wahl', 'Wähler', 'Fahrer', 'Spieler', 'Angst', 'Spannung', 'Erzählung', 'Schlafanzug'], V: ['wählen', 'auswählen', 'fahren', 'spielen', 'übernachten', 'einschlafen', 'erzählen'], A: ['wählerisch', 'wählbar', 'befahrbar', 'ängstlich', 'nächtlich', 'spannend', 'schläfrig'] };

export function verify(t, T, where) {
  const g = t.g, txt = T_(t.text || ''), prm = T_(t.prompt);
  // Jede Musterlösung wird als richtig erkannt; ein angehängter Buchstabe nicht
  for (const p of fields(t)) for (const a of p.acc) { T.ok(checkField(p, a).ok, `${where}: Lösung „${a}“ wird nicht akzeptiert`); T.ok(!checkField(p, a + 'x').ok, `${where}: falsche Antwort wird akzeptiert`); }

  if (g === 'sart') { const s = txt.replace(/ …$/, ''); T.eq(t.opts[t.ans], ART[satzart(s)], `${where}: Satzart von „${s}“`); }
  if (g === 'szeichen') { const lines = t.seg.map(x => (typeof x === 'string' ? x : '#')).join('').split('<br>'); lines.forEach((l, i) => T.eq(t.gaps[i], MARK[satzart(l.replace('#', ''))], `${where}: Satzzeichen für „${l}“`)); }
  if (g === 'smark') { const want = Object.keys(ART).find(k => prm.includes(ART[k] + 'e')); T.eq(t.tokens.map((x, i) => (satzart(x) === want ? i : -1)).filter(i => i >= 0).join(), t.ans.join(), `${where}: ${ART[want]}e`); }
  if (g === 'befehl') { const v = prm.match(/Verb (\S+)/)[1]; T.eq([...fields(t)[0].acc].sort().join(), [...BEF[v]].sort().join(), `${where}: Befehlsform von ${v}`); T.ok(!checkField(fields(t)[0], lc1(BEF[v][0])).ok, `${where}: Kleinschreibung am Satzanfang akzeptiert`); }

  if (g === 'redezeichen') {
    const s = t.seg.map(x => (typeof x === 'string' ? x : t.gaps[x.gap])).join('').split('<br>');
    for (const l of s) T.ok(REDE_OK.test(l), `${where}: Lösung ist keine korrekte wörtliche Rede: ${l}`);
  }
  if (g === 'redepaul') T.eq(t.tokens.map((x, i) => (REDE_OK.test(x) ? -1 : i)).filter(i => i >= 0).join(), t.ans.join(), `${where}: Pauls Fehler`);
  if (g === 'redeschreib') {
    const f = fields(t)[0], a = f.acc[0];
    T.ok(REDE_OK.test(a), `${where}: Musterlösung falsch: ${a}`);
    const bub = T_(t.text.match(/class="bub">(.+?)<\/span>/)[1]);
    T.ok(a.endsWith(`„${bub}“`) && a.startsWith(prm.match(/Begleitsatz „(.+?)“ auf\.$/)[1] + ':'), `${where}: Sprechblase oder Begleitsatz fehlt in der Lösung`);
    T.ok(checkField(f, a.replace(/[„“]/g, '"')).ok, `${where}: Anführungszeichen von der Tastatur nicht akzeptiert`);
    T.ok(!checkField(f, a.replace(':', '')).ok, `${where}: ohne Doppelpunkt akzeptiert`);
    T.ok(!checkField(f, a.replace(/([.?!])“$/, '“$1')).ok, `${where}: Satzzeichen hinter den Redezeichen akzeptiert`);
  }
  if (g === 'redeteil') { const m = txt.match(/^(.+?): „(.+)“$/); T.eq(t.opts[t.ans], /Begleitsatz/.test(prm) ? m[1] : m[2], `${where}: Begleitsatz/Rede`); }

  if (g === 'trenne') { const seg = segment(t.words.join(' ')); T.ok(seg && validSentence(t.words.join(' ')), `${where}: Satz nicht zerlegbar: ${t.words.join(' ')}`); if (seg) T.eq(cutsFromSeg(seg).join(), [...t.ans].sort((a, b) => a - b).join(), `${where}: Striche`); }
  if (g === 'zaehl') { const seg = segment(txt); T.ok(seg, `${where}: nicht zerlegbar`); if (seg) T.eq(t.opts[t.ans], String(seg.filter(s => s.r !== 'P2').length), `${where}: Anzahl Satzglieder`); }
  if (g === 'umstell') {
    for (const o of [t.ord, ...(t.ordAlt || [])]) {
      let s = o.map(i => t.items[i]).join(' '); s = s.charAt(0).toUpperCase() + s.slice(1) + (/Fragesatz/.test(prm) ? '?' : '.');
      T.ok(validSentence(s), `${where}: als richtig gilt ein falscher Satz: ${s}`);
      if (!/Fragesatz/.test(prm)) { const start = prm.match(/„(.+?)“/)[1]; T.ok(s.startsWith(start), `${where}: beginnt nicht mit ${start}: ${s}`); }
    }
  }
  if (g === 'umfalsch') t.opts.forEach((o, i) => T.eq(validSentence(o), i !== t.ans, `${where}: ${o} ${i === t.ans ? 'als falsch markiert, ist aber gültig' : 'ist ungültig'}`));
  if (g === 'subjmark' || g === 'praedmark' || g === 'zomark' || g === 'praepmark') {
    const seg = segment(t.tokens.join(' ')); T.ok(seg, `${where}: nicht zerlegbar`);
    if (seg) {
      const want = g === 'subjmark' ? ['S'] : g === 'praedmark' ? ['P', 'P2'] : g === 'zomark' ? [/Zeit/.test(prm) ? 'Z' : 'O'] : null;
      const idx = want ? seg.filter(s => want.includes(s.r)).flatMap(s => [...Array(s.n)].map((_, k) => s.from + k)) : seg.filter(s => s.r === 'O').map(s => s.from);
      if (g === 'praepmark') T.ok(PREP.has(lc1(t.tokens[idx[0]])), `${where}: ${t.tokens[idx[0]]} ist keine Präposition`);
      T.eq([...t.ans].sort((a, b) => a - b).join(), idx.join(), `${where}: markierte Wörter`);
    }
  }
  if (g === 'subjfill') { const seg = segment(txt); const s = seg.find(x => x.r === 'S').t; T.ok(checkField(fields(t)[0], s).ok, `${where}: Subjekt ${s} nicht akzeptiert`); }
  if (g === 'zofill') { const seg = segment(txt); const r = /Zeit/.test(prm) ? 'Z' : 'O'; const s = seg.find(x => x.r === r).t; T.ok(checkField(fields(t)[0], s).ok && checkField(fields(t)[0], lc1(s)).ok, `${where}: ${s} nicht akzeptiert`); }
  if (g === 'bestimme') { const N = { S: 'Subjekt', P: 'Prädikat', Z: 'Zeitbestimmung', O: 'Ortsbestimmung' }; t.left.forEach((l, i) => T.eq(t.right[t.pairs[i]], N[PH.get(lc1(l))], `${where}: ${l}`)); }
  if (g === 'frage' || (g === 'zoart' && t.opts.length > 2)) {
    const ul = (t.text.match(/<u>(.+?)<\/u>/) || [])[1]; const r = PH.get(lc1(ul));
    const want = r === 'S' ? 'Wer oder was?' : r === 'P' ? 'Was tut …?' : r === 'Z' ? ZQ[lc1(ul)] : OQ[lc1(ul)];
    T.eq(t.opts[t.ans], want, `${where}: Frage nach ${ul}`); T.ok(validSentence(txt), `${where}: Satz ungültig`);
  }
  if (g === 'zoart' && t.opts.length === 2) { const ul = t.text.match(/<u>(.+?)<\/u>/)[1]; T.eq(t.opts[t.ans], PH.get(lc1(ul)) === 'Z' ? 'Zeitbestimmung' : 'Ortsbestimmung', `${where}: Zeit/Ort ${ul}`); }
  if (g === 'praep') {
    if (t.kind === 'cloze') { const lines = t.seg.map(x => (typeof x === 'string' ? x : '#' + x.gap)).join('').split('<br>'); lines.forEach(l => { const h = T_(l).match(/\((.+?)\)/)[1]; const gi = +l.match(/#(\d+)/)[1]; T.eq(t.gaps[gi], MERGE[h], `${where}: ${h}`); }); }
    else T.eq(fields(t)[0].acc[0], MERGE[t.text.match(/<b>(.+?)<\/b>/)[1]], `${where}: Verschmelzung`);
  }
  if (g === 'verbmark') T.eq(t.tokens.map((w, i) => (VFORM.has(w.replace(/[.,]/g, '')) ? i : -1)).filter(i => i >= 0).join(), t.ans.join(), `${where}: Verben`);
  if (g === 'verbwahl') { T.ok(WVERB.has(t.opts[t.ans]), `${where}: ${t.opts[t.ans]} kein Verb`); T.eq(t.opts.filter(o => WVERB.has(o)).length, 1, `${where}: mehrere Verben`); }
  if (g === 'grundform') T.eq(fields(t)[0].acc[0], GF[T_(t.parts[0]).replace(/ →$/, '')], `${where}: Grundform`);
  if (g === 'person') { const m = prm.match(/: (\S+) → (\S+)/); T.eq(fields(t)[0].acc[0], PF[m[1] + ' ' + m[2]], `${where}: Personalform`); }
  if (g === 'wortfeld') {
    if (/nicht/.test(prm)) { const f = prm.match(/Wortfeld (\S+)\?/)[1]; T.eq(t.opts.filter(o => !FELD[f].includes(o)).join(), t.opts[t.ans], `${where}: Wortfeld ${f}`); }
    else { const k = Object.keys(WF_ANS).find(x => txt.includes(x)); T.eq(t.opts[t.ans], WF_ANS[k], `${where}: ${txt}`); }
  }
  if (g === 'bpwahl') {
    const w = txt.split(' ').pop(); const ok = w.replace('?', t.opts[t.ans]), bad = w.replace('?', t.opts[1 - t.ans]);
    T.ok(RIGHT.has(ok) && !RIGHT.has(bad), `${where}: ${ok} / ${bad}`);
  }
  if (g === 'verlfill') {
    const f = fields(t), w = f[1].acc[0], e = f[0].acc[0];
    T.ok(RIGHT.has(w), `${where}: ${w} ist nicht richtig geschrieben`);
    T.ok(PLURAL[w] === e || INF[w] === e || (e.startsWith(w) && /^(es|er|e)$/.test(e.slice(w.length))), `${where}: Verlängerung ${e} passt nicht zu ${w}`);
    const masked = T_(t.parts[0]).split(' ').find(x => x.includes('?')); T.eq(masked.length, w.length, `${where}: Maske ${masked}`);
  }
  if (g === 'paul') T.eq(t.tokens.map((w, i) => (PAULW[w.replace(/[.,]$/, '')] ? i : -1)).filter(i => i >= 0).join(), t.ans.join(), `${where}: Pauls Fehlerwörter`);
  if (g === 'paulfix') T.eq(fields(t)[0].acc[0], PAULW[prm.match(/schreibt (\S+)\./)[1]], `${where}: Korrektur`);
  if (g === 'wfstreich') { const f = prm.match(/Wortfamilie (\S+)\?/)[1]; T.eq(t.tokens.map((w, i) => (FAMS[f].includes(w) ? -1 : i)).filter(i => i >= 0).join(), t.ans.join(), `${where}: Fremde in ${f}`); }
  if (g === 'wfstamm') { const ws = txt.split(' · '); const inAll = o => ws.every(w => w.toLowerCase().includes(o.replace(/-/g, ''))); T.eq(t.opts.filter(inAll).join(), t.opts[t.ans], `${where}: Wortstamm eindeutig`); }
  if (g === 'wfcloze') { const all = t.seg.filter(x => typeof x === 'string').join(''); const k = Object.keys(CLOZE).find(x => all.includes(x)); T.eq(t.gaps.join('|'), CLOZE[k], `${where}: Lückentext`); }
  if (g === 'wfbilde') { const k = Object.keys(BILD).filter(x => T_(t.parts[0]).includes(x)).sort((a, b) => b.length - a.length)[0]; T.eq(fields(t)[0].acc[0], BILD[k], `${where}: ${t.parts[0]}`); }
  if (g === 'wfart') { const w = prm.match(/ist (\S+)\?/)[1]; const k = Object.keys(WART).find(x => WART[x].includes(w)); T.eq(t.opts[t.ans], { N: 'Nomen', V: 'Verb', A: 'Adjektiv' }[k], `${where}: Wortart ${w}`); }
}
