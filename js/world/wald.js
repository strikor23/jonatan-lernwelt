// Welt „Die Chroniken von Aurelion“ (Wald): Bilder und Bildschirm-Aufbau, die es nur in dieser Welt gibt.
// Nur Darstellung. Abläufe, Prüfung und Spielstand bleiben im Kern (app.js, core/).
import { esc } from '../core/ui.js';
import { BELTS } from './settings.js';

const IMG = 'img/wald/';
export const on = () => document.documentElement.dataset.world === 'wald';

// Wörter dieser Welt für die gemeinsamen Bildschirme
export const WORDS = { map: 'Waldkarte', place: 'Ort', sealed: 'Dieser Ort ist noch von Dornen überwuchert. Er öffnet sich, sobald es Stoff dafür gibt.', profile: 'Kater-Profil', mentorLabel: 'Die Eule' };

// Orte auf der Waldkarte: Punkt (x/y in % des Bildes) und Nebel-Fläche, solange der Ort versiegelt ist
const PLACES = {
  mathe: { code: 'MA', x: 24, y: 55, bh: 26, fog: [0, 40, 44, 60] },
  englisch: { code: 'EN', x: 24, y: 22, bh: 26, fog: [5, 2, 36, 40] },
  deutsch: { code: 'DE', x: 74, y: 22, bh: 26, fog: [56, 0, 34, 40] },
  raetsel: { code: 'KN', x: 75, y: 68, bh: 26, fog: [60, 54, 30, 46] },
};
const BOSS_AT = { x: 92, y: 44, bh: 26 };

const FACES = {
  fokus: ['gesicht-fokus.webp', 'konzentriert'],
  treffer: ['gesicht-treffer.webp', 'grinst'],
  fehler: ['gesicht-fehler.webp', 'ist erschrocken'],
  boss: ['boss-kopf.webp', 'Der Dornen-Wirrwarr'],
  mentor: ['eule-kopf.webp', 'Die Eule'],
};
const LINES = {
  fokus: ['Erst lesen, dann springen.', 'Ohren auf. Was ist gesucht?', 'Ruhig. Pfote für Pfote.', 'Genau hinsehen, dann zuschlagen.'],
  treffer: ['Erwischt!', 'Sauber gelandet.', 'Genau so.', 'Krallen raus, Treffer drin.'],
  combo: ['Die Serie läuft. Bleib genau.', 'Nichts hält dich gerade auf.'],
  fehler: ['Uff. Nochmal genau hinsehen.', 'Kurz durchatmen. Die Eule hat einen Tipp.', 'Daneben. Lies die Frage nochmal.'],
  boss: ['Ich überwuchere jede Zahl.', 'Ein Fehler, und ich wachse.', 'Lies genau. Oder auch nicht.', 'Meine Dornen sind überall.'],
  bosshit: ['Krrr… meine Ranken!', 'Grrr. Getroffen.', 'Meine Dornen brechen!'],
  bosswin: ['Ha! Ich wachse weiter.', 'Zu schnell gesprungen?'],
  mentorsay: ['Schau genau hin. Gleich bist du dran.'],
};
const pick = a => a[Math.floor(Math.random() * a.length)];

// Einzelbilder für Story-Panels und Ergebnisse. Außerhalb dieser Welt: nichts.
export function art(kind, opt = '') {
  if (!on()) return '';
  if (kind === 'mentor') return `<img class="w-mentor" src="${IMG}eule.webp" alt="Die alte Eule, deine Mentorin" width="546" height="685">`;
  if (kind === 'boss') return `<img class="w-boss" src="${IMG}boss.webp" alt="Der Dornen-Wirrwarr, ein Wesen aus Dornenranken mit einem gelben Auge" width="602" height="640">`;
  if (kind === 'face') { const f = FACES[opt] || FACES.fokus; return `<img class="w-face${opt === 'down' ? ' down' : ''}" src="${IMG}${opt === 'down' ? FACES.boss[0] : f[0]}" alt="" width="320" height="340">`; }
  return '';
}

// Seitenleiste im Spiel: Gesicht und eine Sprechblase. Rein dekorativ, Rückmeldung steht im Aufgaben-Panel.
export function side(kind) {
  if (!on()) return '';
  const k = FACES[kind] ? kind : 'fokus';
  const say = kind === 'mentor' ? LINES.mentorsay : LINES[kind] || LINES.fokus;
  return `<aside class="w-side" aria-hidden="true"><div class="w-facebox${k === 'boss' ? ' boss' : ''}" id="wfacebox"><img id="wface" src="${IMG}${FACES[k][0]}" alt="" width="320" height="340"></div><p class="w-say" id="wsay">${esc(pick(say))}</p></aside>`;
}
export function mood(kind) {
  const img = document.getElementById('wface'); if (!img) return;
  const face = kind === 'bosshit' || kind === 'bosswin' ? 'boss' : kind === 'combo' ? 'treffer' : kind;
  img.src = IMG + (FACES[face] || FACES.fokus)[0];
  const say = document.getElementById('wsay'); if (say) say.textContent = pick(LINES[kind] || LINES.fokus);
  const box = document.getElementById('wfacebox');
  if (box && (kind === 'bosshit' || kind === 'fehler')) { box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); }
}

// Startseite: Name und Gürtel links, Tagesquest als Pfad, Menü oben; rechts springt der Kater
export function home(c) {
  const roundsHTML = c.rounds.map((r, i) => {
    const done = c.done.has(r.id), next = !done && i === c.nextIdx;
    return `<button class="qr${done ? ' done' : ''}${next ? ' next' : ''}" data-act="quest" data-id="${esc(r.id)}"><span class="qn">${done ? '✓' : i + 1}</span><span class="qt"><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></span><span class="go">${done ? 'nochmal' : next ? 'Los ▸' : '▸'}</span></button>`;
  }).join('');
  const belt = BELTS[c.rank.i] || BELTS[0];
  return `${c.prolog}<section class="pn hero w-home">
  <header class="w-top"><span class="w-brand">${esc(c.setName)}</span><nav class="acts w-menu" aria-label="Hauptmenü">${c.menu}</nav></header>
  <div class="w-art" aria-hidden="true"><img src="${IMG}held.webp" alt="" width="1136" height="704"></div>
  <div class="w-left">
    <p class="w-tag">${esc(WORDS.profile)}${c.title ? ' · ' + esc(c.title) : ''}</p>
    <h1 class="w-name">${esc(c.name)}</h1>
    <div class="w-rank"><span class="w-belt" style="--belt:${belt}">${esc(c.rank.name)}</span><span class="w-xp" role="progressbar" aria-label="Fortschritt zum nächsten Gürtel" aria-valuenow="${c.pct}" aria-valuemin="0" aria-valuemax="100"><b style="width:${c.pct}%"></b></span><span class="w-xpn">${c.xp} XP${c.rank.next ? ` · noch ${Math.max(0, c.rank.to - c.xp)} bis „${esc(c.rank.next)}“` : ''}${c.mastery ? ' · ' + esc(c.mastery) : ''}</span></div>
    ${c.countdown}
    <div class="w-path"><div class="w-qhead"><b>Tagesquest</b><span>${c.nDone}/${c.rounds.length} Runden · ca. ${c.minutes} min</span></div><div class="quest">${roundsHTML || '<p class="mut">Heute ist noch nichts dran. Schau auf der Waldkarte, welcher Ort offen ist.</p>'}</div>${c.allDone && c.rounds.length ? '<p class="w-done">Tagesquest geschafft. Alles Weitere ist Bonus.</p>' : ''}</div>
  </div>
  </section>`;
}

// Waldkarte: jeder Ort ist ein Fach. Versiegelte Orte liegen unter Dornen-Nebel.
export function map(c) {
  const pins = [], fogs = [];
  c.subjects.forEach((s, i) => {
    const d = PLACES[s.id]; if (!d) return;
    if (!s.open && d.fog) fogs.push(`<div class="w-fog" style="left:${d.fog[0]}%;top:${d.fog[1]}%;width:${d.fog[2]}%;height:${d.fog[3]}%"></div>`);
    pins.push(`<button class="w-pin${s.open ? (s.id === c.current ? ' now' : '') : ' lock'}" data-act="${s.open ? 'isle' : 'sealed'}" data-s="${s.id}" style="--x:${d.x}%;--y:${d.y}%;--bh:${d.bh}px;--d:${.3 + i * .07}s" aria-label="${esc(s.name)}, ${esc(s.subject)}${s.open ? '' : ', versiegelt'}"><span class="plate"><em>${d.code}</em><b>${esc(s.name)}</b><small>${s.open ? esc(s.subject) : 'überwuchert'}</small></span><i class="beam"></i><i class="dot"></i></button>`);
  });
  const ex = c.exam;
  pins.push(`<button class="w-pin boss right" data-act="training" style="--x:${BOSS_AT.x}%;--y:${BOSS_AT.y}%;--bh:${BOSS_AT.bh}px;--d:.7s" aria-label="Dornen-Dickicht: Arbeiten und Tests${ex ? ', ' + esc(ex.title) + ' in ' + ex.dl + ' Tagen' : ''}"><span class="plate"><em>${ex ? ex.dl + ' T' : '!!'}</em><b>Dornen-Dickicht</b><small>Arbeiten und Tests</small></span><i class="beam"></i><i class="dot"></i></button>`);
  return `<div class="w-map">
  <div class="w-mapbox"><div class="w-mapfloat"><img src="${IMG}karte.webp" alt="Karte des Waldes Aurelion: ein See, eine riesige hohle Eiche, ein Felsengrat mit Wasserfall, ein Farntal und ein Steinkreis, verbunden durch leuchtende Pfade; am Rand ein Dornendickicht" width="1408" height="768">${fogs.join('')}${pins.join('')}</div></div>
  <aside class="pn w-panel">${c.panel}<p class="w-foot">${c.openCount} von ${c.subjects.length} Orten offen${ex ? ` · ${esc(ex.title)} in ${ex.dl} Tagen` : ''}</p></aside>
  </div>`;
}
