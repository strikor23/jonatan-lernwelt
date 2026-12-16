# Hinweis für Claude

Dieses Repository ist **öffentlich** und enthält nur die App. Die Arbeitsanweisungen, das Lernerprofil und alles Persönliche liegen im privaten Repository `strikor23/jonatan-lernwelt-wissen`. Lies dort zuerst `CLAUDE.md`.

Hier niemals Persönliches ablegen: nur der Vorname, keine Nachnamen, Noten, Profile, Befunde oder Fotos von Buchseiten. Wörter aus dem privaten Profil (siehe dort, Abschnitt „Nur für Claude“) tauchen weder in der App noch in Commits, Issues oder Pull Requests auf.

Technik in Kürze: derselbe Spielmotor wie in `strikor23/tristan-lernwelt`, reine ES-Module ohne Build-Schritt (`index.html` → `js/app.js`). Jonatans Welt „Die Chroniken von Aurelion“ steckt in `js/world/settings.js`, `js/world/wald.js`, `css/wald.css` und `img/wald/`. Neuer Stoff = neues Paket in `js/packs/`, eingetragen in `js/content.js`, dazu ein unabhängiger Prüfer in `tests/verify/<paket-id>.mjs`. Nach jeder Änderung an `js/` oder `css/` erst `node tools/version.mjs` (Versionsstempel in `index.html`, damit auch Safari neue Versionen sofort lädt), dann vor jedem Push `npm test` (Generatoren, Eingaben, Spielstand, Klick-Test im Browser); nur bei grün veröffentlichen. Spielstand-Format (`js/core/store.js`, Schlüssel `jonatan_lernwelt_*`) nur mit Migration und Test ändern.
