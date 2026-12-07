// Jonatans Welt: „Die Chroniken von Aurelion“, ein uralter Wald. Gleicher Motor wie bei Tristan, andere Kulisse.
// Alles eigene Figuren und Namen.
export const SUBJECTS = ['mathe', 'deutsch', 'englisch', 'raetsel'];
export const SUBJECT_NAMES = { mathe: 'Mathe', deutsch: 'Deutsch', englisch: 'Englisch', raetsel: 'Knobeln' };

export const SETTINGS = {
  wald: {
    name: 'Die Chroniken von Aurelion', tag: 'Ein uralter Wald bei Mondlicht. Du bist ein junger Kater, der vor nichts zurückweicht.',
    accent: '#ff7a1a', place: 'Ort', heroAsk: 'Wie heißt dein Kater?', heroHint: 'Such dir einen Namen aus. So nennen dich die Eule und alle anderen im Wald.', mentor: 'die alte Eule', foe: 'der Dornen-Wirrwarr',
    prolog: 'Der Dornen-Wirrwarr kriecht durch Aurelion. Er überwuchert alles, was man vergisst: Zahlen, Wörter, Regeln. Wo er wächst, wird der Wald still. Die alte Eule landet neben dir auf einer Wurzel. „Du hast keine Angst vor ihm, das sehe ich. Gut. Jeder Ort im Wald hat eine Prüfung. Besteh sie, und der Wald wird wieder hell.“',
    islands: {
      mathe: ['Zahlengrat', 'Felsen, Wasserfall und Zahlen bis zur Million. Jede Stufe ist eine Kletterpartie.'],
      deutsch: ['Farntal der Wörter', 'Zwischen den Farnen verstecken sich Wörter. Wer die Regeln kennt, findet den Weg.'],
      englisch: ['Mondsee', 'Am Steg wartet ein Boot. Drüben spricht man Englisch.'],
      raetsel: ['Steinkreis', 'Uralte Steine voller Muster und Rätsel. Nur für Knobler.'],
    },
    ranks: ['Weißgurt', 'Gelbgurt', 'Orangegurt', 'Grüngurt', 'Blaugurt', 'Braungurt', 'Schwarzgurt'],
  },
};
// Lernregeln dieser App. examplesFirst: vor jedem neuen Thema ein vorgerechnetes Beispiel zeigen.
// Bei Jonatan aus: Lösungswege gibt es nach einem Fehler und in der Wissens-Schriftrolle.
export const RULES = { examplesFirst: false };

// Gürtelfarben für die Anzeige des Rangs
export const BELTS = ['#f4f1e8', '#ffd84a', '#ff8a2a', '#3fbf5f', '#3f7fe0', '#8a5a34', '#111111'];
// Ränge: Ein 30-Minuten-Tag bringt grob 500–900 XP. Schwarzgurt nach einigen Wochen, nicht nach Tagen.
export const RANK_XP = [0, 600, 2000, 5000, 10000, 18000, 30000];

// floor: Rang, der schon erreicht war (Ränge gehen nie verloren, auch wenn die Stufen umgestellt wurden)
export function rankOf(setting, xp, floor = 0) {
  const S = SETTINGS[setting] || SETTINGS.wald;
  let i = 0; for (let k = 0; k < RANK_XP.length; k++) if (xp >= RANK_XP[k]) i = k;
  i = Math.min(RANK_XP.length - 1, Math.max(i, floor || 0));
  return { i, name: S.ranks[i], next: S.ranks[i + 1] || null, from: RANK_XP[i], to: RANK_XP[i + 1] || null };
}

// Ausrüstung: über Ränge und Kapitel freigeschaltet
export const GEAR_BY_RANK = [
  ['Blattstein-Anhänger', 'Startausrüstung'], ['Moos-Pfotenschutz', 'Rang 2'], ['Glutfell-Umhang', 'Rang 3'], ['Eulenfeder', 'Rang 4'],
  ['Mondstein-Kralle', 'Rang 5'], ['Schattenpfad-Mantel', 'Rang 6'], ['Krone aus Eichenlaub', 'Rang 7'],
];

export const ACH = [
  ['first', 'Erster Treffer', 'Die erste Aufgabe gelöst.'], ['c5', 'Combo ×5', 'Fünf Treffer am Stück.'], ['c10', 'Combo ×10', 'Zehn Treffer am Stück.'], ['c20', 'Unaufhaltsam', 'Zwanzig Treffer am Stück.'],
  ['perfect', 'Makellos', 'Ein Level ganz ohne Fehler.'], ['speed', 'Blitzschnell', 'Ein Level in unter 3 Minuten.'], ['comeback', 'Comeback', 'Eine ähnliche Aufgabe nach einem Fehler geknackt.'],
  ['quest1', 'Tagwerk', 'Die erste Tagesquest geschafft.'], ['quest5', 'Fünf Tage stark', 'Fünf Tagesquests geschafft.'], ['back', 'Zeit zurückgewonnen', 'Eine Tagesquest in unter 25 Minuten.'],
  ['weak', 'Schwachstellen-Jäger', 'Ein Schwachstellen-Training beendet.'], ['hits100', '100 Treffer', 'Hundert Aufgaben richtig.'], ['hits500', '500 Treffer', 'Fünfhundert Aufgaben richtig.'],
  ['boss', 'Bossbezwinger', 'Einen Endboss geschlagen.'], ['boss1', 'Note 1 gegen den Boss', 'Eine Probe-Arbeit mit Note 1.'], ['careful', 'Adlerauge', '10 Kontroll-Blicke im Endboss ohne Fehler.'],
  ['blitz10', 'Torjäger', 'Zehn Tore im Elfmeter-Blitz.'], ['report', 'Gemeldet', 'Eine kaputte Aufgabe gemeldet. Danke!'], ['mastered', 'Gemeistert', 'Ein Thema an zwei Tagen mit 90 % gelöst.'],
  ['master5', 'Fünffach gemeistert', 'Fünf Themen gemeistert.'], ['master15', 'Themen-Meister', 'Fünfzehn Themen gemeistert.'],
  ['plan', 'Mit Plan', 'Eine Arbeit oder einen Test eingetragen und den Lernplan gestartet.'], ['examready', 'Bereit', 'Den ganzen Lernpfad bis zur Arbeit geschafft.'],
  ['raid', 'Gemeinsam stark', 'Einen Raid-Boss im Team besiegt.'], ['raid3', 'Eingespieltes Team', 'Drei Raids gewonnen.'],
  ['vok50', 'Wortjäger', '50 Vokabeln sicher.'], ['vok200', 'Sprachkralle', '200 Vokabeln sicher.'], ['vokprobe', 'Testreif', 'Einen Vokabel-Probetest mit Note 1.'],
];
