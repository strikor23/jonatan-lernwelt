// Inhaltspaket „Hobbies and sports“ (Englisch 4. Klasse): Hobbys benennen und schreiben, His/Her und is/are,
// sich vorstellen („This is me“), das Interview mit „Can you …? – Yes, I can. / No, I can't.“,
// Sportarten erkennen, die -ing-Form und ein Sport-Rap. Alle Sätze sind eigene Abwandlungen.
// Englische Antworten werden geprüft wie im Vokabeltraining (Feld mit en: true): Satzzeichen und
// Groß/klein sind egal, außer bei „I“ und Namen; Kurzformen gelten wie die Langform.
import { setSeed, newSeed, rnd, R, pick, shuf } from '../../core/rng.js';

const E = (acc, o) => Object.assign({ acc: [...new Set(acc)], en: true }, o || {});
const isF = p => p && typeof p === 'object';
const pic = s => `<span class="pic" aria-hidden="true">${s}</span>`;
const q = s => `<b class="en">${s}</b>`;

/* ---------- Wortschatz ---------- */
// core: die zehn Hobbys von der Bildseite. p = Bildzeichen, v = Verb dazu, typo = typische Schreibfehler
export const HOBBIES = [
  { en: 'playing tennis', de: 'Tennis spielen', p: '🎾', v: 'play tennis', core: 1, typo: ['playing tenis', 'plaing tennis'] },
  { en: 'swimming', de: 'Schwimmen', p: '🏊', v: 'swim', core: 1, typo: ['swiming', 'swimmming'] },
  { en: 'riding a bike', de: 'Fahrrad fahren', p: '🚲', v: 'ride a bike', core: 1, typo: ['riding a bik', 'ridding a bike'] },
  { en: 'playing the guitar', de: 'Gitarre spielen', p: '🎸', v: 'play the guitar', core: 1, typo: ['playing the gitar', 'playing the guiter'] },
  { en: 'reading books', de: 'Bücher lesen', p: '📚', v: 'read books', core: 1, typo: ['reading boocks', 'reeding books'] },
  { en: 'ice skating', de: 'Schlittschuh laufen', p: '⛸️', v: 'ice skate', core: 1, typo: ['ice skateing', 'ise skating'] },
  { en: 'playing the piano', de: 'Klavier spielen', p: '🎹', v: 'play the piano', core: 1, typo: ['playing the pianno', 'playing the piana'] },
  { en: 'snowboarding', de: 'Snowboard fahren', p: '🏂', v: 'snowboard', core: 1, typo: ['snowbording', 'snoboarding'] },
  { en: 'playing football', de: 'Fußball spielen', p: '⚽', v: 'play football', core: 1, typo: ['playing footbal', 'playing fotball'] },
  { en: 'riding a horse', de: 'Reiten', p: '🐎', v: 'ride a horse', core: 1, typo: ['riding a hors', 'riding a hourse'] },
  { en: 'skateboarding', de: 'Skateboard fahren', p: '🛹', v: 'skateboard', typo: ['skatebording', 'skeitboarding'] },
  { en: 'playing basketball', de: 'Basketball spielen', p: '🏀', v: 'play basketball', typo: ['playing basketbal', 'playing basktball'] },
  { en: 'dancing', de: 'Tanzen', p: '💃', v: 'dance', typo: ['danceing', 'dansing'] },
  { en: 'playing golf', de: 'Golf spielen', p: '⛳', v: 'play golf', typo: ['playing gholf', 'playing golff'] },
  { en: 'running', de: 'Laufen', p: '🏃', v: 'run', typo: ['runing', 'runnning'] },
];
const CORE = HOBBIES.filter(h => h.core);
const pool = t => (t >= 3 ? HOBBIES : CORE);

const GIRLS = ['Mia', 'Lena', 'Emma', 'Sophie', 'Hanna', 'Lily', 'Zoe', 'Ella'];
const BOYS = ['Ben', 'Max', 'Leo', 'Finn', 'Noah', 'Tom', 'Jack', 'Luke'];
const person = () => { const g = rnd() < 0.5; return { name: pick(g ? GIRLS : BOYS), g, pos: g ? 'Her' : 'His', icon: g ? '👧' : '👦', de: g ? 'Ihr' : 'Sein', deP: g ? 'Ihre' : 'Seine' }; };

// -ing-Form: 1 = einfach anhängen, 2 = stummes e fällt weg, 3 = Endbuchstabe verdoppeln
export const VERBS = [
  ['play', 'playing', 1], ['read', 'reading', 1], ['jump', 'jumping', 1], ['kick', 'kicking', 1], ['throw', 'throwing', 1], ['sing', 'singing', 1], ['paint', 'painting', 1], ['cook', 'cooking', 1], ['climb', 'climbing', 1],
  ['ride', 'riding', 2], ['skate', 'skating', 2], ['dance', 'dancing', 2], ['write', 'writing', 2], ['skateboard', 'skateboarding', 1], ['dive', 'diving', 2],
  ['swim', 'swimming', 3], ['run', 'running', 3], ['shop', 'shopping', 3], ['jog', 'jogging', 3],
];

/* ---------- This is me ---------- */
const NUM = { 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve' };
const NUM_DE = { 8: 'acht', 9: 'neun', 10: 'zehn', 11: 'elf', 12: 'zwölf' };
const CITIES = ['London', 'Berlin', 'Hamburg', 'Dublin', 'Bonn', 'York'];
const FOODS = [['pizza', 'Pizza', '🍕'], ['spaghetti', 'Spaghetti', '🍝'], ['chips', 'Pommes', '🍟'], ['chicken', 'Hähnchen', '🍗'], ['pancakes', 'Pfannkuchen', '🥞'], ['ice cream', 'Eis', '🍨']];
const PETS = [['dogs', 'Hunde', '🐶'], ['cats', 'Katzen', '🐱'], ['horses', 'Pferde', '🐴'], ['rabbits', 'Kaninchen', '🐰'], ['birds', 'Vögel', '🐦']];
const CLASSES = ['4a', '4b', '4c', '4d'];
const STARTS = [
  ['Ich heiße …', 'My name is …'], ['Ich bin … Jahre alt.', "I'm … years old."], ['Ich wohne in …', 'I live in …'], ['Meine Hobbys sind …', 'My hobbies are …'],
  ['Ich bin in Klasse …', "I'm in class …"], ['Mein Lieblingsessen ist …', 'My favourite food is …'], ['Ich mag …', 'I like …'], ['Meine Lieblingssportart ist …', 'My favourite sport is …'],
];
function profile() {
  const g = rnd() < 0.5, [h1, h2] = shuf(CORE).slice(0, 2);
  const age = R(8, 12);
  return { name: pick(g ? GIRLS : BOYS), age, city: pick(CITIES), h1, h2, cls: pick(CLASSES), food: pick(FOODS), pet: pick(PETS) };
}
const card = P => `<div class="steck"><p><b>Steckbrief</b></p><ul><li>Name: ${P.name}</li><li>Alter: ${P.age} Jahre</li><li>Wohnort: ${P.city}</li><li>Hobbys: ${P.h1.p} ${P.h1.de}, ${P.h2.p} ${P.h2.de}</li><li>Klasse: ${P.cls}</li><li>Lieblingsessen: ${P.food[2]} ${P.food[1]}</li><li>mag: ${P.pet[2]} ${P.pet[1]}</li></ul></div>`;

/* ---------- Interview ---------- */
export const CAN = [
  ['Can you play tennis?', 'Kannst du Tennis spielen?', '🎾'], ['Can you swim?', 'Kannst du schwimmen?', '🏊'], ['Can you ride a bike?', 'Kannst du Fahrrad fahren?', '🚲'],
  ['Can you play the guitar?', 'Kannst du Gitarre spielen?', '🎸'], ['Can you play the piano?', 'Kannst du Klavier spielen?', '🎹'], ['Can you play football?', 'Kannst du Fußball spielen?', '⚽'],
  ['Can you ride a horse?', 'Kannst du reiten?', '🐎'], ['Can you play golf?', 'Kannst du Golf spielen?', '⛳'], ['Can you snowboard?', 'Kannst du Snowboard fahren?', '🏂'],
  ['Can you play basketball?', 'Kannst du Basketball spielen?', '🏀'], ['Can you dance?', 'Kannst du tanzen?', '💃'], ['Can you skate?', 'Kannst du skaten?', '⛸️'],
];
const YES = 'Yes, I can.', NO = "No, I can't.";
const QA = [
  ['How are you?', "I'm fine, thanks."], ["What's your name?", 'My name is Leo.'], ['How old are you?', "I'm ten years old."], ['Where do you live?', 'I live in Dublin.'],
  ["What's your favourite food?", 'My favourite food is pizza.'], ["What's your favourite sport?", 'My favourite sport is rugby.'], ['What are your hobbies?', 'My hobbies are swimming and dancing.'],
];

/* ---------- Sport in der Welt (eigene Beschreibungen) ---------- */
export const SPORTS = [
  { en: 'baseball', clues: ['A team has got 9 players.', 'You hit the ball with a bat.', 'It is a favourite sport in the USA.'] },
  { en: 'netball', clues: ['A team has got 7 players.', 'It is like basketball.', 'The players must stay in their zones.'] },
  { en: 'rugby', clues: ['The ball looks like an egg.', 'A team has got 15 players.', 'You can throw or kick the ball.'] },
  { en: 'cheerleading', clues: ['The team is called a squad.', 'They like dancing.', 'They are good at acrobatics.'] },
  { en: 'football', clues: ['A team has got 11 players.', 'You kick a round ball into a goal.', 'Only the goalkeeper can catch the ball.'] },
  { en: 'basketball', clues: ['A team has got 5 players.', 'You throw the ball into a basket.', 'The players bounce the ball.'] },
  { en: 'tennis', clues: ['You play with a racket.', 'The ball is small and yellow.', 'There is a net in the middle.'] },
  { en: 'golf', clues: ['You hit a very small ball.', 'The ball must go into a hole.', 'You walk a lot on the grass.'] },
];

/* ================= Generatoren ================= */

// Bilder und Hobbys verbinden (Draw lines)
function gHpic(t) {
  const hs = shuf(t >= 3 ? [...CORE.filter(h => /riding|playing the/.test(h.en)), ...shuf(HOBBIES).slice(0, 4)].filter((h, i, a) => a.indexOf(h) === i).slice(0, 6) : shuf(CORE).slice(0, t === 1 ? 4 : 5));
  const right = shuf(hs.map(h => h.en));
  return { kind: 'match', bigLeft: true, prompt: 'Verbinde: Welches Hobby passt zu welchem Bild? Tippe ein Bild an, dann das Hobby.', left: hs.map(h => h.p), right, pairs: hs.map(h => right.indexOf(h.en)),
    hint: 'Sag dir das Bild erst auf Deutsch. Dann such das englische Wort: playing … ist „… spielen“, riding … ist „… reiten/fahren“.',
    steps: hs.map(h => `${h.p} = ${h.en} (${h.de})`), ansText: hs.map(h => `${h.p} ${h.en}`).join(' · ') };
}

// Das richtige Hobby wählen: Stufe 1 verschiedene Hobbys, Stufe 2 mit Schreibfehler-Falle, Stufe 3 mit play-Falle
function gHchoose(t) {
  const h = pick(pool(t));
  let wrong;
  if (t === 1) wrong = shuf(CORE.filter(x => x !== h)).slice(0, 3).map(x => x.en);
  else if (t === 2) wrong = [pick(h.typo), ...shuf(CORE.filter(x => x !== h)).slice(0, 2).map(x => x.en)];
  else wrong = [...h.typo, h.v];
  const opts = shuf([h.en, ...wrong]);
  return { kind: 'choice', prompt: `${pic(h.p)} Welches Hobby ist das? ${q('My hobby is ___.')}`, opts, ans: opts.indexOf(h.en),
    hint: t === 1 ? 'Schau genau aufs Bild. Was macht man da?' : t === 2 ? 'Eine Antwort hat einen Schreibfehler. Lies jeden Buchstaben.' : 'Nach „My hobby is“ kommt die -ing-Form (playing, riding, swimming). Und: genau auf die Buchstaben schauen.',
    steps: [`${h.p} heißt ${h.de}.`, `Auf Englisch: <b>${h.en}</b>`] };
}

// Hobby selbst schreiben
function gHwrite(t) {
  const h = pick(pool(t));
  const mask = h.en.split(' ').map(w => w[0] + ' _'.repeat(w.length - 1)).join('   ');
  const prompt = t === 1 ? `${pic(h.p)} Schreib das Hobby auf Englisch. <span class="mut">(${h.de})</span>` : t === 2 ? `${pic(h.p)} Schreib das Hobby auf Englisch.` : `Wie heißt das Hobby auf Englisch? <b>${h.de}</b>`;
  return { kind: 'fill', prompt, text: t === 1 ? `<span class="mask">${mask}</span>` : '', parts: ['My hobby is', E([h.en]), '.'],
    hint: `Es hat ${h.en.split(' ').length} Wort${h.en.split(' ').length > 1 ? 'e' : ''} und fängt mit „${h.en[0]}“ an. Nach „My hobby is“ kommt die -ing-Form.`,
    steps: [`${h.de} = <b>${h.en}</b>`, `Buchstabe für Buchstabe: ${h.en.split('').join(' ').replace(/   /g, ' · ')}`] };
}

// Hören: welches Bild passt? (englische Aussprache, ohne Ton als Text)
function gHlisten(t) {
  const hs = shuf(pool(t)).slice(0, 4), h = hs[0];
  const opts = shuf(hs.map(x => x.p));
  return { kind: 'choice', prompt: 'Hör gut zu: Welches Hobby hörst du? Tippe das Bild an.', say: `My hobby is ${h.en}.`, sayLang: 'en-GB', sym: true, opts, ans: opts.indexOf(h.p),
    hint: 'Hör nochmal hin (🔊). Achte auf das wichtigste Wort.', steps: [`Gesagt wurde: „My hobby is ${h.en}.“`, `Das ist ${h.p} ${h.de}.`] };
}

// Pauls Patzer: falsch geschriebene Hobbys finden
function gHspell(t) {
  const n = t === 1 ? 4 : t === 2 ? 5 : 6, nb = t === 3 ? 2 : 1;
  const hs = shuf(pool(t)).slice(0, n);
  const badIdx = shuf(hs.map((_, i) => i)).slice(0, nb);
  const tokens = hs.map((h, i) => (badIdx.includes(i) ? pick(h.typo) : h.en));
  return { kind: 'mark', lines: true, prompt: `Paul der Patzer-Pinguin hat seine Hobbys aufgeschrieben. ${nb === 1 ? 'Ein Wort ist' : 'Zwei Wörter sind'} falsch geschrieben. Tippe ${nb === 1 ? 'es' : 'sie'} an.`, tokens, ans: badIdx.sort((a, b) => a - b),
    hint: 'Lies jedes Wort langsam, Buchstabe für Buchstabe. Doppelte Buchstaben und das stumme e sind Pauls Lieblingsfallen.',
    steps: badIdx.map(i => `Falsch: ${tokens[i]} → richtig: <b>${hs[i].en}</b>`) };
}

// -ing-Form bilden
function gHing(t) {
  const v = pick(VERBS.filter(x => (t === 1 ? x[2] === 1 : t === 2 ? x[2] <= 2 : x[2] >= 2)));
  const rule = v[2] === 1 ? 'Einfach -ing anhängen.' : v[2] === 2 ? 'Das stumme e am Ende fällt weg, dann -ing.' : 'Kurzes Wort mit kurzem Laut: Der letzte Buchstabe wird verdoppelt, dann -ing.';
  return { kind: 'fill', prompt: `Mach aus dem Verb ein Hobby: ${q(`I like to ${v[0]}.`)}`, parts: ['My hobby is', E([v[1]]), '.'],
    hint: t === 1 ? 'Hänge -ing an das Verb.' : 'Endet das Verb auf -e? Dann fällt das e weg. Ist es kurz wie swim oder run? Dann wird der letzte Buchstabe doppelt.',
    steps: [rule, `${v[0]} → <b>${v[1]}</b>`] };
}

// Sport-Rap: Reimwörter einsetzen
const RAP = [
  [['I do it. It\'s ', 'fun', '. I like it when I ', 'run', '.'], 'fun – run'],
  [['I do it. It\'s ', 'great', '. I like it when I ', 'skate', '.'], 'great – skate'],
  [['I do it. It\'s ', 'okay', '. I like it when I ', 'play', '.'], 'okay – play'],
  [['I do it. It\'s ', 'cool', '. I do it after ', 'school', '.'], 'cool – school'],
  [['Snow and ice? That\'s ', 'nice', '! I go ', 'snowboarding', ' twice.'], 'nice – twice'],
];
function gHrap(t) {
  const lines = shuf(RAP).slice(0, t === 1 ? 2 : 3);
  const seg = [], gaps = [];
  lines.forEach(([L], i) => {
    if (i) seg.push('<br>');
    seg.push(L[0], { gap: gaps.length }, L[2], { gap: gaps.length + 1 }, L[4]); gaps.push(L[1], L[3]);
  });
  const extra = shuf(['swim', 'sad', 'jump', 'book', 'bad'].filter(w => !gaps.includes(w))).slice(0, t === 3 ? 3 : 2);
  return { kind: 'cloze', prompt: 'Der Sport-Rap: Setz die Wörter ein. Achte auf die Reime!', seg, gaps, bank: shuf([...gaps, ...extra]),
    hint: 'Die Wörter am Zeilenende reimen sich: fun – run, great – skate, okay – play, cool – school.',
    steps: lines.map(([L, r]) => `${L.join('')} <span class="mut">(Reim: ${r})</span>`), ansText: gaps.join(' · ') };
}

// His oder Her? is oder are?
function gHhis(t) {
  const P = person();
  if (t === 1) {
    const h = pick(CORE), opts = ['His', 'Her'];
    return { kind: 'choice', prompt: `${pic(P.icon)} This is ${P.name}. ${q(`___ hobby is ${h.en}.`)}`, opts, ans: opts.indexOf(P.pos),
      hint: `Ist ${P.name} ein Junge oder ein Mädchen? Junge: His (sein). Mädchen: Her (ihr).`, steps: [`${P.name} ist ein ${P.g ? 'Mädchen' : 'Junge'}.`, `<b>${P.pos}</b> hobby is ${h.en}.`] };
  }
  if (t === 2) {
    const [a, b] = shuf(CORE).slice(0, 2);
    return { kind: 'cloze', prompt: `${pic(P.icon)} This is ${P.name}. Setz die richtigen Wörter ein.`, seg: [{ gap: 0 }, ' hobbies ', { gap: 1 }, ` ${a.en} and ${b.en}.`], gaps: [P.pos, 'are'], bank: ['His', 'Her', 'is', 'are'],
      hint: 'Junge: His, Mädchen: Her. Ein Hobby: is. Mehrere Hobbys: are.', steps: [`${P.name} ist ein ${P.g ? 'Mädchen' : 'Junge'}: ${P.pos}.`, `hobbies = mehrere, also are: <b>${P.pos} hobbies are</b> ${a.en} and ${b.en}.`], ansText: `${P.pos} hobbies are` };
  }
  let Q; do Q = person(); while (Q.g === P.g);
  const [a, b, c] = shuf(CORE).slice(0, 3);
  return { kind: 'cloze', prompt: `${pic(P.icon)} ${pic(Q.icon)} Zwei Freunde. Setz die richtigen Wörter ein.`,
    seg: [`This is ${P.name}. `, { gap: 0 }, ' hobby ', { gap: 1 }, ` ${a.en}.<br>This is ${Q.name}. `, { gap: 2 }, ' hobbies ', { gap: 3 }, ` ${b.en} and ${c.en}.`],
    gaps: [P.pos, 'is', Q.pos, 'are'], bank: ['His', 'Her', 'is', 'are'],
    hint: 'Für jede Person einzeln: Junge oder Mädchen? Ein Hobby oder zwei?', steps: [`${P.name}: ${P.pos} hobby is ${a.en}.`, `${Q.name}: ${Q.pos} hobbies are ${b.en} and ${c.en}.`], ansText: `${P.pos} … is · ${Q.pos} … are` };
}
function gHisare(t) {
  const P = person(), two = rnd() < 0.5, [a, b] = shuf(CORE).slice(0, 2);
  const right = two ? `${P.pos} hobbies are ${a.en} and ${b.en}.` : `${P.pos} hobby is ${a.en}.`;
  if (t === 1) {
    const opts = ['is', 'are'];
    return { kind: 'choice', prompt: `${pic(P.icon)} This is ${P.name}. ${q(two ? `${P.pos} hobbies ___ ${a.en} and ${b.en}.` : `${P.pos} hobby ___ ${a.en}.`)}`, opts, ans: two ? 1 : 0,
      hint: 'Ein Hobby (hobby): is. Mehrere Hobbys (hobbies): are.', steps: [two ? 'Zwei Hobbys, also are.' : 'Ein Hobby, also is.', `<b>${right}</b>`] };
  }
  if (t === 2) {
    const opts = ['hobby', 'hobbies'];
    return { kind: 'choice', prompt: `${pic(P.icon)} This is ${P.name}. ${q(two ? `${P.pos} ___ are ${a.en} and ${b.en}.` : `${P.pos} ___ is ${a.en}.`)}`, opts, ans: two ? 1 : 0,
      hint: 'is gehört zu einem Hobby (hobby), are zu mehreren (hobbies). Achtung: Mehrzahl mit -ies, nicht -ys!', steps: [two ? 'are, also Mehrzahl: hobbies.' : 'is, also Einzahl: hobby.', `<b>${right}</b>`] };
  }
  const other = P.g ? 'His' : 'Her';
  const opts = shuf(two ? [right, `${P.pos} hobbies is ${a.en} and ${b.en}.`, `${P.pos} hobbys are ${a.en} and ${b.en}.`, `${other} hobbies are ${a.en} and ${b.en}.`]
    : [right, `${P.pos} hobby are ${a.en}.`, `${other} hobby is ${a.en}.`, `${P.pos} hobby is ${pick(a.typo)}.`]);
  return { kind: 'choice', prompt: `${pic(P.icon)} This is ${P.name}. Welcher Satz ist ganz richtig?`, opts, ans: opts.indexOf(right),
    hint: 'Prüf drei Dinge: His oder Her? is oder are? Ist alles richtig geschrieben?', steps: [`${P.name}: ${P.pos}. ${two ? 'Zwei Hobbys: hobbies are.' : 'Ein Hobby: hobby is.'}`, `<b>${right}</b>`] };
}

// Satz über eine Person selbst schreiben
function gHsent(t) {
  const P = person();
  if (t === 1) {
    const h = pick(CORE);
    return { kind: 'fill', prompt: `${pic(P.icon)} ${pic(h.p)} This is ${P.name}. Schreib ${P.g ? 'ihr' : 'sein'} Hobby auf.`, parts: [`${P.pos} hobby is`, E([h.en]), '.'],
      hint: `Was zeigt das Bild ${h.p}? Denk an die -ing-Form.`, steps: [`${h.p} = ${h.de} = ${h.en}`, `<b>${P.pos} hobby is ${h.en}.</b>`] };
  }
  const [a, b] = shuf(pool(t)).slice(0, 2);
  if (t === 2) return { kind: 'fill', prompt: `${pic(P.icon)} ${pic(a.p)} ${pic(b.p)} Vervollständige den Satz.`, parts: [`This is ${P.name}.`, E([P.pos], { w: 4 }), 'hobbies are', E([`${a.en} and ${b.en}`, `${b.en} and ${a.en}`]), '.'],
    hint: `Erst: His oder Her? Dann die zwei Hobbys mit „and“ verbinden.`, steps: [`${P.name} ist ein ${P.g ? 'Mädchen' : 'Junge'}: ${P.pos}.`, `<b>${P.pos} hobbies are ${a.en} and ${b.en}.</b>`] };
  return { kind: 'fill', prompt: `Schreib den Satz auf Englisch: <b>Das ist ${P.name}. ${P.deP} Hobbys sind ${a.de} und ${b.de}.</b>`, parts: [`This is ${P.name}.`, E([`${P.pos} hobbies are ${a.en} and ${b.en}.`, `${P.pos} hobbies are ${b.en} and ${a.en}.`])],
    hint: `${P.deP} Hobbys = ${P.pos} hobbies. Mehrere Hobbys: are.`, steps: [`${a.de} = ${a.en}, ${b.de} = ${b.en}`, `<b>${P.pos} hobbies are ${a.en} and ${b.en}.</b>`] };
}

// Satz aus Kärtchen bauen
function gHord(t) {
  const P = person();
  if (t === 1) {
    const h = pick(CORE), items = [P.pos, 'hobby', 'is', h.en];
    const sh = shuf(items.map((_, i) => i));
    return { kind: 'order', sep: '', ph: 'Tippe die Kärtchen in der richtigen Reihenfolge an.', prompt: `${pic(P.icon)} This is ${P.name}. Bau den Satz.`, items: sh.map(i => items[i]), ord: items.map((_, i) => sh.indexOf(i)),
      hint: 'Ein englischer Satz beginnt hier mit His oder Her, dann hobby, dann is.', steps: [`<b>${items.join(' ')}.</b>`], ansText: items.join(' ') + '.' };
  }
  const [a, b] = shuf(pool(t)).slice(0, 2);
  const items = t === 2 ? [P.pos, 'hobbies', 'are', a.en, 'and', b.en] : [`This is ${P.name}.`, P.pos, 'hobbies', 'are', a.en, 'and', b.en];
  const sh = shuf(items.map((_, i) => i)), o = items.map((_, i) => sh.indexOf(i));
  const alt = o.slice(); const ia = items.indexOf(a.en), ib = items.indexOf(b.en); [alt[ia], alt[ib]] = [alt[ib], alt[ia]];
  return { kind: 'order', sep: '', ph: 'Tippe die Kärtchen in der richtigen Reihenfolge an.', prompt: `${pic(P.icon)} ${pic(a.p)} ${pic(b.p)} ${t === 2 ? `This is ${P.name}. ` : ''}Bau den Satz.`, items: sh.map(i => items[i]), ord: o, ordAlt: [alt],
    hint: 'Wer? (His/Her) – was? (hobbies) – are – die Hobbys mit and dazwischen.', steps: [`<b>${items.join(' ')}.</b>`], ansText: items.join(' ') + '.' };
}

// This is me: Steckbrief → Text (Lückentext)
function gMecard(t) {
  const P = profile();
  const parts = [
    ['My name is ', P.name, '.'], ["I'm ", NUM[P.age], ' years old.'], ['I live in ', P.city, '.'], ['My hobbies are ', P.h1.en, ` and ${P.h2.en}.`],
    ["I'm in class ", P.cls, '.'], ['My favourite food is ', P.food[0], '.'], ['I like ', P.pet[0], '.'],
  ];
  const seg = [], gaps = [];
  if (t <= 2) {
    const use = t === 1 ? [1, 2, 5, 6] : [1, 2, 3, 4, 5, 6];
    parts.forEach((p, i) => { if (i) seg.push(' '); if (use.includes(i)) { seg.push(p[0], { gap: gaps.length }, p[2]); gaps.push(p[1]); } else seg.push(p.join('')); });
    const extra = shuf([NUM[P.age === 12 ? 11 : P.age + 1], pick(CITIES.filter(c => c !== P.city)), pick(FOODS.filter(f => f !== P.food))[0], pick(PETS.filter(f => f !== P.pet))[0], pick(CLASSES.filter(c => c !== P.cls))]).filter(w => !gaps.includes(w)).slice(0, t === 1 ? 2 : 3);
    return { kind: 'cloze', prompt: `${P.name} stellt sich vor. Lies den Steckbrief und füll die Lücken.`, fig: card(P), seg, gaps, bank: shuf([...new Set([...gaps, ...extra])]),
      hint: 'Such im Steckbrief die passende Angabe. Achtung: Im Text steht das Alter als Wort (ten, eleven …).', steps: [`<b>${parts.map(p => p.join('')).join(' ')}</b>`], ansText: gaps.join(' · ') };
  }
  const S3 = [['My name is', ` ${P.name}.`], ["I'm", ` ${NUM[P.age]} years old.`], ['I live in', ` ${P.city}.`], ['My hobbies are', ` ${P.h1.en} and ${P.h2.en}.`], ["I'm", ` in class ${P.cls}.`], ['My favourite food is', ` ${P.food[0]}.`], ['I like', ` ${P.pet[0]}.`]];
  S3.forEach(([st, rest], i) => { if (i) seg.push(' '); seg.push({ gap: i }, rest); gaps.push(st); });
  return { kind: 'cloze', prompt: 'Knobel: Hier fehlen die Satzanfänge. Setz sie ein.', fig: card(P), seg, gaps,
    bank: shuf(['My name is', "I'm", 'I live in', 'My hobbies are', 'My favourite food is', 'I like', 'My hobby is', 'I have']),
    hint: 'Jeder Satz braucht einen Anfang: Wer bin ich, wie alt, wo wohne ich, Hobbys, Klasse, Essen, was ich mag.', steps: [`<b>${S3.map(x => x.join('')).join(' ')}</b>`], ansText: gaps.join(' · ') };
}

// Satzanfänge zuordnen
function gMematch(t) {
  const ps = shuf(STARTS).slice(0, t === 1 ? 4 : t === 2 ? 5 : 7);
  const right = shuf(ps.map(p => p[1]));
  return { kind: 'match', prompt: 'Was heißt das auf Englisch? Tippe links an, dann rechts.', left: ps.map(p => p[0]), right, pairs: ps.map(p => right.indexOf(p[1])),
    hint: 'Ich bin … = I\'m …, Ich wohne = I live, Ich mag = I like, Lieblings… = favourite …', steps: ps.map(p => `${p[0]} = ${p[1]}`), ansText: ps.map(p => `${p[0]} = ${p[1]}`).join(' · ') };
}

// Über sich schreiben
function gMewrite(t) {
  const P = profile();
  if (t === 1) {
    const o = pick([
      [`I`, 'live', `in ${P.city}.`, `Ich wohne in ${P.city}.`], [`My`, 'name', `is ${P.name}.`, `Ich heiße ${P.name}.`], [`I'm ${NUM[P.age]}`, 'years', 'old.', `Ich bin ${NUM_DE[P.age]} Jahre alt.`],
      [`My`, 'favourite', `food is ${P.food[0]}.`, `Mein Lieblingsessen ist ${P.food[1]}.`], [`My`, 'hobbies', `are ${P.h1.en} and ${P.h2.en}.`, `Meine Hobbys sind ${P.h1.de} und ${P.h2.de}.`],
      [`I'm in`, 'class', `${P.cls}.`, `Ich bin in Klasse ${P.cls}.`], ['I', 'like', `${P.pet[0]}.`, `Ich mag ${P.pet[1]}.`],
    ]);
    return { kind: 'fill', prompt: `Ein Wort fehlt. <span class="mut">(${o[3]})</span>`, parts: [o[0], E([o[1]]), o[2]],
      hint: `Das fehlende Wort fängt mit „${o[1][0]}“ an.`, steps: [`<b>${o[0]} ${o[1]} ${o[2]}</b>`] };
  }
  const opts2 = [
    [`Ich wohne in ${P.city}.`, [`I live in ${P.city}.`]], [`Ich heiße ${P.name}.`, [`My name is ${P.name}.`]], [`Ich mag ${P.pet[1]}.`, [`I like ${P.pet[0]}.`]],
    [`Ich bin in Klasse ${P.cls}.`, [`I'm in class ${P.cls}.`, `I'm in class ${P.cls.replace(/(\d)/, '$1 ')}.`]],
  ];
  const opts3 = [
    [`Ich bin ${NUM_DE[P.age]} Jahre alt.`, [`I'm ${NUM[P.age]} years old.`, `I'm ${P.age} years old.`]], [`Mein Lieblingsessen ist ${P.food[1]}.`, [`My favourite food is ${P.food[0]}.`]],
    [`Meine Hobbys sind ${P.h1.de} und ${P.h2.de}.`, [`My hobbies are ${P.h1.en} and ${P.h2.en}.`, `My hobbies are ${P.h2.en} and ${P.h1.en}.`]], [`Mein Hobby ist ${P.h1.de}.`, [`My hobby is ${P.h1.en}.`]],
  ];
  const [de, acc] = pick(t === 2 ? opts2 : opts3);
  return { kind: 'fill', prompt: `Schreib den Satz auf Englisch: <b>${de}</b>`, parts: [E(acc)],
    hint: t === 2 ? 'Fang so an: Ich wohne = I live, Ich heiße = My name is, Ich mag = I like, Ich bin = I\'m.' : 'Lieblings… = favourite (mit u!), Hobbys = hobbies (mit -ies), Alter als Wort: ten, eleven …',
    steps: [`<b>${acc[0]}</b>`] };
}

// Lieblingssport
function gFav(t) {
  const s = pick(t === 1 ? CORE.filter(h => /playing/.test(h.en)) : HOBBIES.filter(h => /playing/.test(h.en)));
  const sport = s.en.replace('playing ', '');
  return { kind: 'fill', prompt: `${pic(s.p)} ${q("What's your favourite sport?")} Antworte mit einem ganzen Satz.`, parts: [E([`My favourite sport is ${sport}.`])],
    hint: 'Nimm die Frage als Bauplan: My favourite sport is … (favourite mit u, Sportart ohne playing).', steps: [`<b>My favourite sport is ${sport}.</b>`] };
}

// Pauls Steckbrief mit Fehlern
function gMepaul(t) {
  const P = profile(); P.name = 'Paul';
  const L = [
    [`My name is Paul.`, `My name are Paul.`], [`I'm ${NUM[P.age]} years old.`, `I'm ${NUM[P.age]} year old.`], [`I live in ${P.city}.`, `I live in ${P.city.toLowerCase()}.`],
    [`My hobbies are ${P.h1.en} and ${P.h2.en}.`, t >= 3 ? `My hobbies are ${pick(P.h1.typo)} and ${P.h2.en}.` : `My hobbys are ${P.h1.en} and ${P.h2.en}.`],
    [`I'm in class ${P.cls}.`, `I in class ${P.cls}.`], [`My favourite food is ${P.food[0]}.`, `My favourit food is ${P.food[0]}.`], [`I like ${P.pet[0]}.`, `I likes ${P.pet[0]}.`],
  ];
  const use = t === 1 ? [0, 1, 2, 6] : t === 2 ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
  const nb = t === 1 ? 1 : 2;
  const bad = shuf(use).slice(0, nb);
  const tokens = use.map(i => (bad.includes(i) ? L[i][1] : L[i][0]));
  const ans = use.map((i, k) => (bad.includes(i) ? k : -1)).filter(k => k >= 0);
  return { kind: 'mark', lines: true, prompt: `Paul der Patzer-Pinguin stellt sich vor. ${nb === 1 ? 'Ein Satz ist' : 'Zwei Sätze sind'} falsch. Tippe ${nb === 1 ? 'ihn' : 'sie'} an.`, tokens, ans,
    hint: 'Prüf jeden Satz: is oder are? years mit s? Namen groß? hobbies mit -ies? favourite mit e?', steps: bad.map(i => `Falsch: ${L[i][1]} → richtig: <b>${L[i][0]}</b>`) };
}

// Can you …? – Yes, I can. / No, I can't.
function gCanans(t) {
  const c = pick(CAN), yes = rnd() < 0.5;
  const opts = t === 1 ? [YES, NO] : shuf([YES, NO, "Yes, I can't.", 'No, I can.']);
  return { kind: 'choice', prompt: `${pic(c[2])} ${pic(yes ? '✅' : '❌')} ${q(c[0])} Was antwortet das Kind? ${yes ? '(Es kann es.)' : '(Es kann es nicht.)'}`, opts, ans: opts.indexOf(yes ? YES : NO),
    hint: 'Ja passt zu can, Nein passt zu can\'t. Nie gemischt!', steps: [`${yes ? 'Kann es: Yes, I can.' : "Kann es nicht: No, I can't."}`] };
}
function gCanwrite(t) {
  const c = pick(CAN), yes = rnd() < 0.5;
  return { kind: 'fill', prompt: `${pic(c[2])} ${pic(yes ? '✅' : '❌')} ${q(c[0])} Schreib die kurze Antwort.`, parts: [E([yes ? YES : NO])],
    hint: yes ? 'Ja: Yes, I can.' : "Nein: No, I can't. (can't mit Apostroph)", steps: [`<b>${yes ? YES : NO}</b>`] };
}
function gCanask(t) {
  const c = pick(CAN);
  if (t === 1) {
    const words = c[0].replace('?', '').split(' '); const items = [words[0], words[1], words.slice(2).join(' ') + '?'];
    const all = words.length > 3 ? [words[0], words[1], words[2], words.slice(3).join(' ') + '?'] : items;
    const sh = shuf(all.map((_, i) => i));
    return { kind: 'order', sep: '', ph: 'Tippe die Kärtchen in der richtigen Reihenfolge an.', prompt: `${pic(c[2])} Bau die Frage: <span class="mut">${c[1]}</span>`, items: sh.map(i => all[i]), ord: all.map((_, i) => sh.indexOf(i)),
      hint: 'Fragen mit können beginnen mit Can you …', steps: [`<b>${c[0]}</b>`], ansText: c[0] };
  }
  return { kind: 'fill', prompt: `${t === 2 ? pic(c[2]) + ' ' : ''}Frag auf Englisch: <b>${c[1]}</b>`, parts: [E([c[0]])],
    hint: 'Can you … + Tätigkeit + ?  Bei Instrumenten mit the: play the guitar, play the piano.', steps: [`<b>${c[0]}</b>`] };
}
function gIntorder(t) {
  const name = pick(['Dirk', 'Sam', 'Kim', 'Alex', 'Robin']), c = pick(CAN), yes = rnd() < 0.5;
  const lines = [`Hi, ${name}. How are you?`, "Hi, I'm fine, thanks.", c[0], yes ? YES : NO, 'Thank you for the interview.'];
  if (t >= 2) lines.push("You're welcome. Bye!");
  const sh = shuf(lines.map((_, i) => i));
  return { kind: 'order', sep: '', ph: 'Tippe die Sätze in der richtigen Reihenfolge an.', prompt: `Interview mit dem Sportstar ${name}. In welcher Reihenfolge wird gesprochen?`, items: sh.map(i => lines[i]), ord: lines.map((_, i) => sh.indexOf(i)),
    hint: 'Erst begrüßen und fragen, wie es geht. Dann Frage und Antwort. Zum Schluss bedanken.', steps: lines.map((l, i) => `${i + 1}. ${l}`), ansText: lines.join(' → ') };
}
function gHowmatch(t) {
  const ps = shuf(QA).slice(0, t === 1 ? 4 : t === 2 ? 5 : 7);
  const right = shuf(ps.map(p => p[1]));
  return { kind: 'match', prompt: 'Welche Antwort passt zu welcher Frage?', left: ps.map(p => p[0]), right, pairs: ps.map(p => right.indexOf(p[1])),
    hint: 'How old? → Alter. Where? → Ort. What\'s your name? → Name. How are you? → wie es dir geht.', steps: ps.map(p => `${p[0]} → ${p[1]}`), ansText: ps.map(p => `${p[0]} → ${p[1]}`).join(' · ') };
}

// Sportarten aus aller Welt erkennen
function gSport(t) {
  if (t >= 3) {
    const ss = shuf(SPORTS).slice(0, 4), right = shuf(ss.map(s => s.en));
    return { kind: 'match', prompt: 'Lies die Beschreibungen. Welche Sportart ist das?', left: ss.map(s => s.clues.slice(0, 2).join(' ')), right, pairs: ss.map(s => right.indexOf(s.en)),
      hint: 'Achte auf Zahlen (Spieler pro Team) und besondere Dinge (Ei-Ball, Korb, Schläger).', steps: ss.map(s => `${s.clues[0]} → ${s.en}`), ansText: ss.map(s => s.en).join(' · ') };
  }
  const s = pick(SPORTS), opts = shuf([s.en, ...shuf(SPORTS.filter(x => x !== s)).slice(0, 3).map(x => x.en)]);
  const text = t === 1 ? s.clues.join(' ') : shuf(s.clues).slice(0, 2).join(' ');
  return { kind: 'choice', prompt: 'Welche Sportart ist das?', text: q(text), opts, ans: opts.indexOf(s.en),
    hint: 'Lies jeden Satz einzeln: Wie viele Spieler? Wie sieht der Ball aus? Was macht man damit?', steps: [`${s.clues.join(' ')}`, `Das ist <b>${s.en}</b>.`] };
}

/* ---------- Paket ---------- */
const GEN = { hpic: gHpic, hchoose: gHchoose, hwrite: gHwrite, hlisten: gHlisten, hspell: gHspell, hing: gHing, hrap: gHrap, hhis: gHhis, hisare: gHisare, hsent: gHsent, hord: gHord, mecard: gMecard, mematch: gMematch, mewrite: gMewrite, fav: gFav, mepaul: gMepaul, canans: gCanans, canwrite: gCanwrite, canask: gCanask, intorder: gIntorder, howmatch: gHowmatch, sport: gSport };
const GN = { hpic: 'Hobbys und Bilder verbinden', hchoose: 'Das richtige Hobby wählen', hwrite: 'Hobbys schreiben', hlisten: 'Hobbys hören', hspell: 'Pauls Schreibfehler finden', hing: 'Die -ing-Form', hrap: 'Der Sport-Rap', hhis: 'His oder Her', hisare: 'is oder are, hobby oder hobbies', hsent: 'Sätze über Hobbys schreiben', hord: 'Sätze bauen', mecard: 'This is me: Steckbrief', mematch: 'Sich vorstellen: Satzanfänge', mewrite: 'Über sich schreiben', fav: 'Lieblingssport', mepaul: 'Pauls Steckbrief-Fehler', canans: 'Yes, I can / No, I can\'t', canwrite: 'Kurze Antworten schreiben', canask: 'Can you …? fragen', intorder: 'Das Interview ordnen', howmatch: 'Fragen und Antworten', sport: 'Sportarten der Welt' };

export function make(g, sys, tier, key, seed) {
  if (seed == null) seed = newSeed();
  setSeed(seed);
  if (!GEN[g]) throw new Error('Unbekannter Generator ' + g);
  const task = GEN[g](Math.max(1, Math.min(3, tier || 1)), key);
  if (task.text === '') delete task.text;
  task.g = g; task.sys = sys; task.skill = g + ':' + sys; task.tier = tier;
  task.retryText = 'Nochmal, mit neuen Wörtern!';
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
  if (t.kind === 'fill') return t.parts.filter(isF).map(p => p.acc[0]).join(' · ');
  return '';
}

const L = (name, story, mix) => ({ name, story, mix });
export const PACK = {
  id: 'englisch-hobbies',
  subject: 'englisch',
  title: 'Hobbies and sports',
  short: 'Hobbys und Sport',
  sub: 'Hobbys · His/Her · This is me · Can you …? · Sport in der Welt',
  villain: 'Dornen-Wirrwarr',
  prolog: 'Am Mondsee ist es still geworden. Früher hörte man vom anderen Ufer Stimmen: Kinder, die Fußball spielten, Gitarre, Gelächter. Jetzt liegen Ranken über dem Steg, und die englischen Wörter versinken im Wasser. Die Eule setzt sich aufs Boot. „{hero}, drüben spricht man Englisch. Hol die Wörter zurück, bevor der Wirrwarr sie frisst.“',
  make, answerText,
  skillName: k => GN[k.split(':')[0]] || k,
  care: [['hspell', 'hobbys', 2], ['mepaul', 'ich', 2], ['hisare', 'saetze', 3], ['hspell', 'hobbys', 1], ['mepaul', 'ich', 1]],
  quick: [['hchoose', 'hobbys'], ['hhis', 'saetze'], ['canans', 'interview'], ['hisare', 'saetze'], ['hlisten', 'hobbys']],
  sections: [
    { id: 'hobbys', topic: 'Hobbys', name: 'Der Steg der Hobbys', sub: 'Hobbys erkennen, hören und schreiben', col: '#2fa8c8', attack: 'Mondkralle', gear: 'Mondstein-Anhänger',
      story: 'Auf dem Steg liegen Bilder, nass vom Seewasser: ein Ball, eine Gitarre, ein Pferd. Unter jedem stand ein englisches Wort. Die Ranken haben sie verschluckt.',
      lv: [
        L('Bilder am Steg', 'Die Eule: „Erst das Bild, dann das Wort. Playing heißt spielen, riding heißt reiten oder fahren.“', [['hpic', 'hobbys', 1, 2], ['hchoose', 'hobbys', 1, 2], ['hlisten', 'hobbys', 1, 1], ['hwrite', 'hobbys', 1, 2]]),
        L('Stimmen vom Wasser', 'Vom anderen Ufer rufen Stimmen Wörter herüber. Paul der Patzer-Pinguin schreibt mit. Leider schlampig.', [['hchoose', 'hobbys', 2, 2], ['hwrite', 'hobbys', 2, 2], ['hspell', 'hobbys', 1, 1], ['hlisten', 'hobbys', 2, 1], ['hpic', 'hobbys', 2, 1]]),
        L('Knobel: Der Rap der Wellen', 'Die Wellen klatschen im Takt. Wer den Rhythmus hört, findet die Reime. Und wer weiß, wann aus swim swimming wird, ist schwer zu stoppen.', [['hing', 'hobbys', 2, 2], ['hrap', 'hobbys', 1, 1], ['hwrite', 'hobbys', 3, 2], ['hspell', 'hobbys', 3, 1], ['hing', 'hobbys', 3, 1]]),
      ] },
    { id: 'saetze', topic: 'His/Her, is/are', name: 'Das Lagerfeuer', sub: 'His oder Her, is oder are, Sätze bauen', col: '#ff7a1a', attack: 'Glutsprung', gear: 'Glutstein',
      story: 'Am Ufer brennt ein Lagerfeuer. Waldtiere erzählen dort von ihren Freunden drüben. Aber der Wirrwarr verdreht ihre Sätze: aus Her wird His, aus are wird is.',
      lv: [
        L('Wer ist wer?', 'Junge: His. Mädchen: Her. Ein Hobby: is. Zwei Hobbys: are. Mehr Regeln gibt es hier nicht.', [['hhis', 'saetze', 1, 2], ['hisare', 'saetze', 1, 2], ['hsent', 'saetze', 1, 2], ['hord', 'saetze', 1, 1]]),
        L('Funken im Wind', 'Jetzt kommen ganze Sätze. Bau sie Stück für Stück.', [['hhis', 'saetze', 2, 2], ['hisare', 'saetze', 2, 2], ['hsent', 'saetze', 2, 2], ['hord', 'saetze', 2, 1]]),
        L('Knobel: Zwei Geschichten', 'Zwei Freunde, zwei Geschichten, ein Feuer. Wer genau hinhört, bringt nichts durcheinander.', [['hhis', 'saetze', 3, 2], ['hisare', 'saetze', 3, 2], ['hsent', 'saetze', 3, 2], ['hord', 'saetze', 3, 1]]),
      ] },
    { id: 'ich', topic: 'This is me', name: 'Die hohle Eiche', sub: 'Sich vorstellen: Name, Alter, Wohnort, Hobbys, Lieblingsessen', col: '#3fbf5f', attack: 'Eichenschlag', gear: 'Eichenblatt-Abzeichen',
      story: 'In der hohlen Eiche hängen Steckbriefe von allen, die je über den See gefahren sind. Wer drüben ankommt, muss sich vorstellen. Auf Englisch.',
      lv: [
        L('Steckbriefe', 'My name is … I\'m … years old. Die Eule nickt: „Sechs Satzanfänge, und du kannst dich überall vorstellen.“', [['mematch', 'ich', 1, 2], ['mecard', 'ich', 1, 2], ['mewrite', 'ich', 1, 2], ['mepaul', 'ich', 1, 1]]),
        L('Deine Stimme', 'Jetzt schreibst du die Sätze selbst. Achte auf favourite und hobbies.', [['mecard', 'ich', 2, 2], ['mewrite', 'ich', 2, 2], ['mematch', 'ich', 2, 1], ['mepaul', 'ich', 2, 1], ['fav', 'ich', 1, 1]]),
        L('Knobel: Der leere Steckbrief', 'Ein Steckbrief ohne Satzanfänge. Du musst sie alle kennen.', [['mecard', 'ich', 3, 2], ['mewrite', 'ich', 3, 2], ['mepaul', 'ich', 3, 1], ['fav', 'ich', 2, 2]]),
      ] },
    { id: 'interview', topic: 'Interview und Sport', name: 'Die Arena am anderen Ufer', sub: 'Can you …? – Yes, I can. / No, I can\'t. · Sportarten der Welt', col: '#9b6bd6', attack: 'Arenasprung', gear: 'Siegerband',
      story: 'Drüben steht eine Arena aus Stein. Hier trainieren Sportstars aus aller Welt. Einer will dir ein Interview geben, wenn du die richtigen Fragen stellst.',
      lv: [
        L('Kannst du das?', 'Yes, I can. No, I can\'t. Ja und can, Nein und can\'t. Nie gemischt.', [['canans', 'interview', 1, 2], ['canwrite', 'interview', 1, 2], ['canask', 'interview', 1, 2], ['intorder', 'interview', 1, 1]]),
        L('Das Interview', 'Der Sportstar wartet. Begrüßen, fragen, bedanken.', [['canask', 'interview', 2, 2], ['canwrite', 'interview', 2, 1], ['intorder', 'interview', 2, 1], ['howmatch', 'interview', 1, 1], ['sport', 'interview', 1, 2]]),
        L('Knobel: Sport aus aller Welt', 'Baseball, Netball, Rugby, Cheerleading. Wer die Beschreibung liest, erkennt jeden Sport.', [['sport', 'interview', 2, 2], ['sport', 'interview', 3, 1], ['canask', 'interview', 3, 2], ['howmatch', 'interview', 3, 1], ['canans', 'interview', 3, 1]]),
      ] },
  ],
  boss: { name: 'Dornen-Wirrwarr', minutes: 15,
    intro: 'Mitten auf dem See bricht das Wasser auf. Ranken greifen nach dem Boot, dazwischen ein gelbes Auge. „Hobbies? Ich mache hobbys daraus. Und aus Her wird His, {hero}.“',
    tasks: [['hpic', 'hobbys', 2], ['hwrite', 'hobbys', 2], ['hspell', 'hobbys', 2], ['hing', 'hobbys', 2], ['hhis', 'saetze', 2], ['hisare', 'saetze', 2], ['hsent', 'saetze', 2], ['mecard', 'ich', 2], ['mewrite', 'ich', 2], ['canwrite', 'interview', 2], ['intorder', 'interview', 2], ['sport', 'interview', 2]] },
  sheet: () => {
    const rule = (t, b) => `<section class="pn"><h3>${t}</h3>${b}</section>`;
    return [
      rule('Hobbys', `<ul class="hobl">${HOBBIES.map(h => `<li>${pic(h.p)} <b>${h.en}</b> · ${h.de}</li>`).join('')}</ul><p>Mit Instrumenten steht <b>the</b>: playing the guitar, playing the piano. Bei Ballspielen nicht: playing football, playing tennis.</p>`),
      rule('His oder Her? is oder are?', '<p><b>His</b> = sein (Junge) · <b>Her</b> = ihr (Mädchen)</p><p>Ein Hobby: <b>His hobby is</b> swimming.<br>Mehrere Hobbys: <b>Her hobbies are</b> reading books and ice skating.</p><p>Achtung: hobby → hobb<b>ies</b> (nicht hobbys!)</p>'),
      rule('Die -ing-Form', '<p>play → playing · read → reading<br>stummes e fällt weg: ride → riding, skate → skating, dance → dancing<br>kurzer Laut, Buchstabe doppelt: swim → swimming, run → running</p>'),
      rule('This is me', `<p>${STARTS.map(s => `${s[1]} <span class="mut">(${s[0]})</span>`).join('<br>')}</p><p>favourite schreibt man mit <b>u</b>. Das Alter als Wort: eight, nine, ten, eleven, twelve.</p>`),
      rule('Das Interview', "<p>Hi, … How are you? – I'm fine, thanks.<br>Can you play football? – <b>Yes, I can.</b> / <b>No, I can't.</b><br>Thank you for the interview.</p>"),
      rule('Sport in der Welt', `<p>${SPORTS.slice(0, 4).map(s => `<b>${s.en}</b>: ${s.clues.join(' ')}`).join('<br>')}</p>`),
      rule('Kontroll-Blick (gegen Paul)', '<ol class="steps"><li>His oder Her: Junge oder Mädchen?</li><li>is oder are: ein Hobby oder mehrere?</li><li>Jedes Wort Buchstabe für Buchstabe: doppelte Buchstaben, stummes e, hobbies, favourite.</li></ol>'),
    ].join('');
  },
};
export default PACK;
