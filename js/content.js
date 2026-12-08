// Inhaltsverzeichnis der App: alle Pakete und anstehende Arbeiten.
// Neuer Stoff = neues Paket hier eintragen. Der Spielmotor bleibt unverändert.
import zahlen from './packs/mathe/zahlen.js';
import hobbies from './packs/englisch/hobbies.js';

export const PACKS = [zahlen, hobbies];

// Anstehende Tests und Arbeiten (steuern den Arbeits-Countdown). Datum JJJJ-MM-TT.
export const EXAMS = [
  { id: 'en-test-2026-12-10', kind: 'test', subject: 'englisch', date: '2026-12-10', title: 'Englisch-Test: Hobbies and sports', packs: ['englisch-hobbies'] },
];

// Vokabellisten (Dauertraining). Die Wörter stammen aus dem Schulbuch und liegen deshalb nur
// verschlüsselt im Repository; der Schlüssel wird einmal pro Gerät in der Eltern-Ecke eingegeben.
// Ohne upto: Die Wörter einer Unit kommen nach ihrem Test von selbst ins Dauertraining.
export const VOCAB_PACKS = [
  { id: 'en-sally4', lang: 'en', title: 'Englisch · Sally 4', file: 'data/vokabeln/en-sally4.enc.json' },
];

// Angekündigte Vokabeltests (weitere trägt die Eltern-Ecke ein).
export const VOCAB_TESTS = [
  { id: 'vt-2026-12-10', pack: 'en-sally4', date: '2026-12-10', title: 'Englisch-Test: Hobbies and sports', secs: ['p15', 'p16', 'p17', 'p18', 'p19'] },
];
