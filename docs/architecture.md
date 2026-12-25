# Architektur

## Tech-Stack

| Bereich | Wahl | Details |
|---|---|---|
| Frontend | Vanilla JavaScript, ES-Module | Kein Framework, kein Bundler. Begründung: [ADR 0001](decisions/0001-vanilla-js-ohne-framework.md) |
| Styling | Tailwind CSS 3.4, vorkompiliert (`css/tailwind.css`) | Einmaliger CLI-Lauf, kein laufender Build. Begründung: [ADR 0030](decisions/0030-tailwind-vorkompiliert.md) (löst [ADR 0002](decisions/0002-tailwind-play-cdn.md) ab) |
| Datenhaltung | IndexedDB via Dexie.js | Einzige Datenquelle, UUID-basiert. Begründung: [ADR 0003](decisions/0003-dexie-uuid-datenmodell.md) |
| Hosting | GitHub Pages | Öffentliches Repo. Begründung: [ADR 0005](decisions/0005-github-pages-hosting.md) |
| Backend | Keins (Stand: aktuell) | Geplant, s. "Sync & Infrastruktur" unten |

## Projektstruktur

```
fitlog/
├── index.html            Einstiegspunkt, lädt Dexie (`js/vendor/`) und `css/tailwind.css`, registriert Service Worker
├── manifest.json          PWA-Manifest (Icons, Standalone-Modus, Theme-Farbe)
├── sw.js                  Service Worker: Cache-first App-Shell für Offline-Betrieb
├── tailwind.config.js     Design-Tokens (Farben, Radien, Typografie) für den Tailwind-Build
├── package.json           Nur Dev-seitig: `npm test`, `npm run build:css`
├── css/styles.css         Ergänzungen, die Tailwind nicht abdeckt (Safe-Area, Font-Faces)
├── css/tailwind.input.css Quelle für den Tailwind-Build
├── css/tailwind.css       Generiert (`npm run build:css` aus tailwind.config.js + css/tailwind.input.css), eingecheckt
├── js/
│   ├── db.js              Dexie-Schema + alle Datenbank-Operationen (CRUD, Kaskaden)
│   ├── journal.js         Merkliste für Änderungen und Löschungen (ADR 0052)
│   ├── recordIds.js       Feste Kennungen für Workouts/Workout-Übungen und Umstellung alter Daten
│   ├── sheet.js           Geteilte Bottom-Sheet-Mechanik (Body-Scroll-Sperre, Nav-z-index,
│   │                       Drag-to-Dismiss, `createSheetCloser` für Schließen + Timeout) - kein State/Inhalt, s. ADR 0011
│   ├── exerciseFilter.js  Reine Filterlogik der Übungslisten (Suche, Muskelgruppe)
│   ├── exerciseSheetParts.js  Geteilte Bausteine der Übungs-Sheets (Hülle, Suchleiste, Muskelfilter)
│   ├── actionSheet.js     Action Sheet (`showActionSheet()`): Bestätigungen statt `confirm()`, s. ADR 0029
│   ├── exerciseCreateSheet.js  Neue-Übung-/Übung-bearbeiten-Sheet mit eigenem State, geteilt
│   │                       zwischen Workout- und Statistik-Tab (s. unten)
│   ├── noteSheet.js       Notiz-Sheet (Notiz pro Übung und Tag), s. ADR 0035
│   ├── plateSheet.js      Scheiben-Rechner-Sheet (Langhantel), s. ADR 0044
│   ├── plates.js          Reine Rechenlogik des Scheiben-Rechners (Gesamtgewicht, Limit, Eingabe-Prüfung), ohne DOM/Dexie
│   ├── exerciseInfo.js    Übungs-Infos (primäre/sekundäre Muskeln), eine Quelle für Übungs-Detail-Sheet
│   │                       und Info-Reiter der Statistik-Übungs-Seite
│   ├── exerciseStats.js   Reine Berechnungen für eine Übung (Zeitraum, persönliche Bestwerte, Maximalgewicht je Tag, Volumen je Tag), ohne DOM/Dexie
│   ├── exerciseStatsPanel.js   Statistik-Panel einer Übung (Zeitraum, Diagramm, Bestwerte), geteilt von Statistik-Übungsseite und Workout-Übungsseite
│   ├── weeklyVolume.js    Wochenvolumen: gleitender Durchschnitt und Wochen-Achse (Übersicht-Reiter), ohne DOM/Dexie, s. ADR 0023/0026
│   ├── workoutCounts.js   Karte "Workouts": Kennzahlen, Wochen-/Monatsbalken, ohne DOM/Dexie, s. ADR 0050
│   ├── lineChart.js       Gemeinsame Liniendiagramm-Bausteine (Y-Achse, Zeit-Achse, Labels, Markup), ohne DOM/Dexie, s. ADR 0043
│   ├── swipeBack.js       Seiten-Ebene `#page-layer` und Wisch-Zurück-Geste für Unterseiten, s. ADR 0037-0039
│   ├── reorder.js         Umsortieren per Gedrückthalten + Verschieben (Pointer Events,
│   │                       Auto-Scroll) - kein State/Inhalt, meldet nur (von, nach)
│   ├── pr.js              Reine PR-Berechnung (computePRs), ohne DOM/Dexie, s. ADR 0025
│   ├── muscleStats.js     Reine Berechnung Frequenz/Sätze pro Muskel (getStatsRange,
│   │                       computeMuscleStats), ohne DOM/Dexie, s. ADR 0027
│   ├── profile.js         localStorage-Layer für Username/Token (Profil-Tab)
│   ├── settings.js        Geräte-lokale Einstellungen in localStorage (Standardanzahl Sätze,
│   │                       Wochenziel, Favoriten im Statistik-Tab)
│   ├── backup.js          Export/Import als JSON-Backup (ADR 0034)
│   ├── utils.js           Geteilte Helfer (z. B. escapeHtml, renderMuscleFilterPopup)
│   ├── dates.js           Datums-Helfer ohne DOM/Dexie (parseISODate, formatDate mit benannten
│   │                       Varianten, addMonths, addDays, mondayOf), getestet in tests/dates.test.js
│   ├── app.js              Tab-Router: schaltet zwischen den Views um
│   ├── vendor/dexie.min.js  Lokal ausgelieferte Dexie-Bibliothek, s. ADR 0031
│   └── views/              Ein Modul pro Tab (workout.js, statistics.js, profile.js),
│       │                   jedes exportiert render(container)
│       ├── workout.js, statistics.js, profile.js
│       ├── workout-exercise-detail.js    Sub-View: Übungs-Detailseite im Workout-Tab (s. View-Pattern unten)
│       └── statistics-exercise-detail.js Sub-View: Übungs-Seite im Statistik-Tab (Reiter Statistik/Verlauf/Info)
├── tests/                  `npm test`: db, backup, pr, exerciseStats, lineChart, weeklyVolume, workoutCounts, muscleStats, dates, escapeHtml (+ setup.js), s. "Tests" unten
├── docs/                   Architektur, Features, Design-System, Changelog, ADRs (`decisions/`)
├── drafts/                 UI-Entwürfe, nicht Teil der ausgelieferten App
├── icons/                  App-Icons (generiert, s. unten)
└── .github/dependabot.yml  Dependabot-Konfiguration, s. ADR 0033
```

## View-Pattern

Jede View in `js/views/*.js` folgt demselben Muster: ein modul-lokaler `state`, eine `render(container)`-Funktion (Einstiegspunkt vom Router), eine interne `paint()`, die den Container neu befüllt, und `wireEvents()`, das nach jedem Paint die Event-Listener neu bindet (da `innerHTML` die alten DOM-Knoten ersetzt). Kein virtuelles DOM, kein Diffing — bei der Datenmenge einer Einzelnutzer-Fitness-App unproblematisch.

Optionaler zweiter Export: `unmount()`. `app.js`'s `showView()` ruft ihn (falls vorhanden) auf der bisherigen View auf, bevor zur neuen gewechselt wird — für Aufräumarbeiten, die über den Container hinausgehen (globale Locks, `document`-weite Listener, ausstehende Timeouts). Genutzt von `workout.js`, `profile.js` und `statistics.js` (jeweils für offene Bottom-Sheets) (Body-Scroll-Sperre/Nav-z-index der Bottom-Sheets, s. [design-system.md](archiv/design-system-verlauf.md#navigation), Zwölfte Iteration, sowie ADR 0011) — die meisten Views brauchen das nicht, da bloßes Ersetzen von `innerHTML` beim nächsten `render()` ausreicht.

**Sub-Views**: `workout-exercise-detail.js` (Übungs-Detailseite, [ADR 0010](decisions/0010-uebungs-detailseite.md)) und `statistics-exercise-detail.js` (Übungs-Seite im Statistik-Tab, von `statistics.js` über `openPage()` geöffnet) folgen demselben `render()`/`paint()`/`wireEvents()`-Muster, sind aber nicht in `app.js`s View-Registrierung eingetragen — `workout.js` öffnet die Workout-Detailseite über `openPage()` (`js/swipeBack.js`) in einer eigenen **Seiten-Ebene** `#page-layer` (fixiert über der Tagesübersicht, [ADR 0039](decisions/0039-seiten-ebene-fuer-unterseiten.md)) und ruft `render(layer, { entryId, onBack, refreshUnder })` auf. Die Tagesübersicht in `#view-container` bleibt darunter unangetastet (Scrollposition bleibt von selbst erhalten) und wird beim Zurückgehen über `refreshUnder` in place neu gezeichnet; `onBack()` räumt die Seite auf und entfernt die Ebene (`removePageLayer()`). Bottom-Nav bleibt unbeeinflusst sichtbar (Ebene liegt unter ihr, z-index 8 gegenüber 20). Sheets, die von der Unterseite aus öffnen, liegen weiter im Container der Übersicht (über der Ebene) und sperren per `lockBodyScroll()` auch `#page-layer`.

**Ausnahme**: Bottom-Sheets (großer Kalender, [ADR 0009](decisions/0009-grosser-kalender-vollstaendiges-rendern.md); Übungs-Sheet + die beiden gestapelten Übungs-Detail- und Neue-Übung-Sheets, [ADR 0011](decisions/0011-uebungs-sheet-bottom-sheet-extraktion.md) bzw. [ADR 0014](decisions/0014-neue-uebung-sheet-gestapelt.md), alle in `workout.js`) manipulieren das DOM während des Drag-to-Dismiss-Gestus am Ziehgriff bewusst direkt statt über `paint()` (muss 1:1 dem Finger folgen). Die geteilte Mechanik dafür (Body-Scroll-Sperre, Nav-z-index, Drag-Pointer-Events) steckt in `js/sheet.js` (ADR 0011) - State, Öffnen/Schließen-Zeitpunkt und Render-Inhalt jedes einzelnen Sheets bleiben beim jeweiligen View-Modul. Historisch gab es beim großen Kalender zusätzlich Lazy-Nachladen weiterer Monate beim Scrollen ([ADR 0008](decisions/0008-grosser-kalender-lazy-loading.md)), das spürbares Ruckeln verursachte und durch vollständiges Vorab-Rendern ersetzt wurde.

Dieselbe Grundmechanik (Pointer Events, direkte `transform`-Manipulation während der Geste statt über `paint()`) nutzte zwischenzeitlich auch eine Swipe-to-Delete-Geste auf den Roster-Karten im Workout-Tab ([ADR 0016](decisions/0016-swipe-to-delete-roster.md)) - wieder entfernt, s. [ADR 0017](decisions/0017-kontextmenue-redesign-referenzbild.md). Die dabei gefundene Falle mit `setPointerCapture()`, die den nativen `click` auf verschachtelten Kind-Elementen unzuverlässig macht, bleibt als Lernpunkt in ADR 0016 dokumentiert - relevant für jede künftige Pointer-Event-Geste auf einem Element mit interaktiven Kindern, auch ohne aktuellen Anwendungsfall im Code.

Kalender-Sheet und Übungs-Sheet (die beiden nicht-gestapelten, "untersten" Sheets) rendern ihren Inhalt beim Öffnen/Schließen weiterhin einmalig über den normalen `paint()`-Zyklus, da dabei nichts anderes im DOM steht, was dadurch versehentlich mit angefasst würde. Die beiden gestapelten Sheets (Übungs-Detail-Sheet, Neue-Übung-Sheet) öffnen/schließen dagegen bewusst NICHT über `paint()`, sondern per direkter DOM-Manipulation (`insertAdjacentHTML('beforeend', …)` beim Öffnen; `classList.add('closing')` + `setTimeout` + `.remove()` beim Schließen) und tauchen dafür auch nicht mehr im deklarativen Render-Ausdruck der obersten `paint()`-Funktion auf — Details und Begründung: [ADR 0015](decisions/0015-gestapelte-sheets-ohne-paint.md). Grund: `paint()` ersetzt `currentContainer.innerHTML` komplett und hätte damit auch das bereits offene, darunterliegende Sheet neu aufgebaut — dessen `.bottom-sheet`/`.bottom-sheet-backdrop`-CSS-Klassen tragen `animation`-Eigenschaften, die bei jeder DOM-(Neu-)Einfügung erneut abspielen, wodurch das darunterliegende Sheet sichtbar neu eingeflogen wäre, obwohl es die ganze Zeit sichtbar war. Dieselbe Grundregel wie beim Suchfeld-Teil-Repaint unten, nur eine Ebene höher: nie ein ganzes bereits offenes/animiertes Sheet unnötig neu aufbauen.

Das Übungs-Sheet geht für sein Suchfeld noch einen Schritt weiter (s. design-system.md, Sechsundfünfzigste Iteration): Ein volles `paint()` pro Tastendruck würde das `<input>`-Element bei jedem Zeichen per `innerHTML`-Ersetzung zerstören und neu erzeugen (Fokus/Cursor gehen verloren) und zusätzlich mehrere überlappende, nicht gegeneinander abgesicherte `paint()`-Aufrufe riskieren. Erster (und bewusst einziger) Fall eines gezielten Teil-Repaints in der App: `repaintExerciseSheetInPlace()` ersetzt nur den `#exercise-sheet-root`-Teilbaum, liest dafür ausschließlich aus einem beim Öffnen einmalig geladenen Zwischenspeicher (`exerciseSheetCache`) statt erneut die DB zu fragen, bleibt dadurch komplett synchron und kann Fokus/Cursor-Position danach ohne Race-Risiko wiederherstellen. Alle übrigen Interaktionen in der App bleiben beim einfacheren "volles `paint()`"-Modell.

## Datenmodell

Sechs Dexie-Daten-Tabellen (Schema-Version 8, dazu die Merkliste `changes`, [ADR 0052](decisions/0052-merkliste-fuer-den-abgleich.md)) mit UUID-`id`. Ausnahmen: Standard-Übungen (s. u.) haben stabile Slug-IDs, `workouts` und `workoutExercises` feste Kennungen aus Datum bzw. Übung ([ADR 0051](decisions/0051-feste-kennungen-fuer-workouts.md)):

- **exercises** — `id, name, primaryMuscleIds (Array, multiEntry-Index), secondaryMuscleIds (Array, multiEntry-Index), isBuiltin (nullable), createdAt, updatedAt`; optional `note` (dauerhafte Notiz zur Übung, nicht indiziert, s. [ADR 0036](decisions/0036-notiz-zur-uebung.md)). Muskel-Zuordnung seit Schema-Version 3 ([ADR 0013](decisions/0013-uebung-muskel-verknuepfung.md)) — beide IDs stammen aus der festen `MUSCLE_GROUPS`-Liste (s. u.), keine eigene Verknüpfungstabelle (keine Zusatzdaten pro Zuordnung nötig). `createExercise()`/`updateExercise()` validieren gegen die feste Liste; `updateExercise()` lässt eine bestehende Zuordnung unangetastet, wenn kein `muscleAssignment`-Argument übergeben wird (reines Umbenennen). Bestehende, vor Version 3 angelegte Übungen haben beide Felder `undefined`, keine automatische Migration. `isBuiltin: true` seit Schema-Version 4 ([ADR 0021](decisions/0021-standard-uebungen.md)) markiert eine mit der App ausgelieferte, vom Nutzer nicht veränderbare Standard-Übung — `updateExercise()`/`deleteExercise()` lehnen sie ab, das Übungs-Detail-Sheet zeigt für sie im "⋮"-Kontextmenü nur den Notiz-Eintrag (seit ADR 0036, vorher blendete es das Menü komplett aus). Feste Liste `BUILTIN_EXERCISES` + idempotenter `seedBuiltinExercises()`, beide in `js/db.js`, läuft bei jedem App-Start. Seit Schema-Version 5 ([ADR 0022](decisions/0022-mehrere-primaere-muskeln.md)) ist `primaryMuscleIds` (vorher `primaryMuscleId`, ein einzelner nullable Wert) ein Array wie `secondaryMuscleIds` — eine Übung kann mehrere primäre Muskeln haben; bestehende, vor Version 5 angelegte Übungen behalten ihr altes `primaryMuscleId`-Feld ungenutzt in der DB, keine Migration
- **routines** — `id, name, createdAt, updatedAt`
- **routineExercises** — Verknüpfungstabelle Routine↔Übung (Vorlage): `id, routineId, exerciseId, order`
- **workouts** — `id, routineId (nullable), date ('YYYY-MM-DD'), createdAt, updatedAt`. Höchstens ein Workout pro Kalendertag (`date`), unabhängig davon ob Vergangenheit/Gegenwart/Zukunft. Kein `startedAt`/`finishedAt` mehr — kein Konzept von "Training beenden", jeder Tag bleibt dauerhaft bearbeitbar. Begründung: [ADR 0007](decisions/0007-workout-tab-tagesbasiertes-modell.md)
- **workoutExercises** — welche Übungen zu einem konkreten Workout gehören, unabhängig davon ob schon Sätze existieren: `id, workoutId, exerciseId, order, sourceRoutineId (nullable), startedAt (nullable), createdAt, updatedAt`. `startedAt` wird einmalig beim ersten Satz für diese Übung gesetzt und beim Löschen des letzten Satzes (`deleteSet()`) wieder auf `null` zurückgesetzt — Grundlage der dynamischen Sortierung (begonnene Übungen zuerst nach Startzeitpunkt, dann unbegonnene nach `order`). `sourceRoutineId` unterscheidet routinen-stammende (werden bei Routine-Wechsel/-Entfernen aufgeräumt, solange unbegonnen) von manuell hinzugefügten Übungen (`null`, bleiben davon unberührt — s. `addExercisesToWorkout()`, Übungs-Sheet im Workout-Tab, [ADR 0011](decisions/0011-uebungs-sheet-bottom-sheet-extraktion.md))
- **sets** — `id, workoutId, exerciseId, weight, reps, createdAt, updatedAt`. Nachträgliches Bearbeiten (`updateSet`) ist über die Übungs-Detailseite wieder möglich — [ADR 0007](decisions/0007-workout-tab-tagesbasiertes-modell.md) hatte das noch als Konsequenz des Verlauf-Wegfalls ausgeschlossen, [ADR 0010](decisions/0010-uebungs-detailseite.md) führt es wieder ein

`sets` und `workoutExercises` haben zusätzlich den kombinierten Index `[workoutId+exerciseId]` (seit Schema-Version 6).

Details zu Beziehungen und Lösch-Kaskaden: [ADR 0004](decisions/0004-loesch-kaskaden.md) (Grundregeln) und [ADR 0007](decisions/0007-workout-tab-tagesbasiertes-modell.md) (Erweiterung um `workoutExercises`).

**Feste Referenzdaten (keine Dexie-Tabelle):** Zwei Code-Konstanten in `js/db.js`, beide vom Nutzer nicht bearbeitbar und zur Laufzeit unveränderlich (Begründung: [ADR 0012](decisions/0012-muskelgruppen-feste-taxonomie.md), erweitert um [ADR 0020](decisions/0020-einzelne-muskeln-statt-muskelgruppen.md)):
- `MUSCLES` (`{ id, name, groupId }`, 18 Einträge) — die einzelnen Muskeln. Seit ADR 0020 referenzieren `exercises.primaryMuscleIds`/`secondaryMuscleIds` (s. o.) hierauf statt auf eine Muskelgruppe. Zuordnung per Chip-Auswahl im Neue-Übung-Sheet ([ADR 0014](decisions/0014-neue-uebung-sheet-gestapelt.md)).
- `MUSCLE_GROUPS` (`{ id, name }`, 7 Einträge: Brust, Schultern, Rücken, Arme, Bauch, Po, Beine) — dient nur noch der Anzeige/dem Filtern (Dropdown-Pill-Filter im Übungs-Sheet, filtert über `muscleGroupIdOf()`, ob EIN BELIEBIGER primärer Muskel einer Übung zur gewählten Gruppe gehört, s. ADR 0022), keine Übung verweist mehr direkt darauf.

## PWA-Mechanik

- **Manifest** (`manifest.json`): `display: standalone`, Icons, Theme-Farbe `#121212` (s. [design-system.md](design-system.md) für die vollständige Farbpalette)
- **iOS-Sonderfall**: `apple-mobile-web-app-capable` + `apple-touch-icon` zusätzlich zum Manifest nötig, da iOS das Web-App-Manifest für den Standalone-Modus nicht vollständig respektiert
- **Safe-Area**: `viewport-fit=cover` + `env(safe-area-inset-*)` in CSS, für Notch/Dynamic-Island/Home-Indicator. Muss an jedem Screen-Rand, der Inhalt zeigen könnte, explizit angewendet werden (`.safe-top`, `.safe-bottom`) — wird nicht automatisch vererbt
- **Service Worker** (`sw.js`): Cache-first für alle GET-Requests. Cached alle App-Dateien (`cache.addAll`, `cache: 'reload'`) inklusive der lokal ausgelieferten Dexie-Bibliothek; scheitert der Install, bleibt der alte Worker aktiv. Keine Cross-Origin-Abhängigkeit mehr ([ADR 0031](decisions/0031-dexie-lokal.md))
- **Cache-Versionierung**: `CACHE_NAME` in `sw.js` muss bei jeder Änderung an einer gecachten Datei hochgezählt werden — sonst bleiben Nutzer auf dem alten Stand hängen (Cache-first bedient aus dem Cache, bevor überhaupt geprüft wird, ob es was Neueres gibt)
- **Aufräumen alter Caches**: Cache Storage gilt je Origin, andere Apps unter derselben Adresse teilen ihn sich. Beim Aktivieren löscht `sw.js` deshalb nur veraltete Caches mit dem Präfix `fitlog-` (`CACHE_PREFIX`), nie fremde. Jeder Fitlog-Cache muss dieses Präfix tragen (bisher durchgehend `fitlog-v<Zahl>`)
- **iOS-Update-Verhalten (Icon)**: Ein bereits zum Home-Bildschirm hinzugefügtes Icon wird von iOS nicht automatisch aktualisiert, wenn sich `apple-touch-icon.png` ändert — erfordert Entfernen + Neu-Hinzufügen
- **iOS-Update-Verhalten (Service Worker)**: Eine als Home-Bildschirm-App (standalone) geöffnete PWA prüft von sich aus deutlich seltener auf Service-Worker-Updates als ein normaler Safari-Tab — ein einfaches Neuöffnen reicht auf iOS oft nicht. Gegenmaßnahme in `app.js`: `registration.update()` explizit bei jedem App-Start und bei `visibilitychange` (zu "visible") aufrufen, plus ein `controllerchange`-Listener, sobald ein neuer Service Worker die Kontrolle übernimmt (dank `skipWaiting`/`clients.claim()` in `sw.js` passiert das automatisch, sobald ein Update gefunden wurde) — damit ist die neue Version zeitnah sichtbar statt erst nach mehrfachem manuellem Neustart. Der Reload selbst läuft aber NICHT bedingungslos: Ist `document.visibilityState` zu diesem Zeitpunkt `"visible"` (App gerade aktiv in Benutzung — offenes Sheet, halb ausgefülltes Formular), wird er auf den nächsten Wechsel in den Hintergrund zurückgestellt (`pendingReloadAfterUpdate`-Flag) statt sofort auszuführen; ist die App bereits unsichtbar, läuft er sofort, da das dann niemanden stört. Ursprünglich bedingungslos, per Nutzer-Bugreport korrigiert (s. design-system.md, Einundneunzigste Iteration): ein zufällig mit einem App-Update zusammenfallendes Öffnen eines Sheets (z. B. "Profil verknüpfen") wirkte dadurch wie ein spontanes Schließen des Sheets samt Rücksprung zum Start-Tab. Mit einem simulierten Update lokal verifiziert (Reload löst tatsächlich aus, alte Caches werden korrekt ersetzt).
- **Zoom deaktiviert**: Pinch- und Doppeltipp-Zoom sind bewusst unterbunden, damit sich die Bedienung stärker wie eine native App anfühlt (kein versehentliches Reinzoomen beim Training). `viewport`-Meta-Tag allein reicht dafür nicht mehr — moderne Safari-Versionen ignorieren `user-scalable=no` aus Barrierefreiheits-Gründen bewusst. Zuverlässiger Weg: `touch-action: manipulation` auf `html`/`body` in `css/styles.css` (bewusst nicht `touch-action: none`, das würde auch Scrollen blockieren). Meta-Tag (`maximum-scale=1, user-scalable=no`) bleibt zusätzlich als Absicherung für andere Browser/ältere Safari-Versionen. Separates Problem, eigene Lösung: iOS zoomt zusätzlich automatisch hinein, sobald ein `<input>` mit Schriftgröße < 16px fokussiert wird — global `input { font-size: 16px }` verhindert das, unabhängig von `touch-action`. Bewusster Accessibility-Trade-off für eine private App mit kleinem, bekanntem Nutzerkreis — die systemweite iOS-Vergrößerungsfunktion bleibt davon unberührt.

## Icon-Generierung

Das Icon (Hantel, um 45° gedreht, `accent` auf flachem `base`) entsteht parametrisch in [`scripts/build-icons.mjs`](../scripts/build-icons.mjs): Das Skript schreibt die Vektorquelle `scripts/icon.svg` und rendert daraus `icons/icon-512.png`, `icon-192.png` und `apple-touch-icon.png` (Playwright/Chromium, kein Teil von `package.json`). Innenscheiben und Griff sind eine einzige Kontur, der Griff geht über Hohlkehlen nahtlos in die Scheiben über; die kleinen Außenscheiben stehen frei daneben. Die PNGs sind vollflächig quadratisch ohne eingebackene Rundung (iOS und Android maskieren selbst), das Zeichen liegt innerhalb der Maskable-Sicherheitszone, deshalb `purpose: "any maskable"` im Manifest. Details und Begründung: [ADR 0049](decisions/0049-app-icon-hantel.md).

## Nicht-funktionale Anforderungen

- **Offline-Fähigkeit (zentrale Anforderung)**: App muss vollständig funktionsfähig sein, ohne dass je eine Internetverbindung bestanden hat (Erstinstallation ausgenommen, s. [ADR 0030](decisions/0030-tailwind-vorkompiliert.md)). Alle Kernfunktionen laufen ausschließlich gegen IndexedDB, ohne Netzwerk-Abhängigkeit.
- **HTTPS-Voraussetzung**: Service Worker funktionieren nur über HTTPS (oder `localhost` lokal) — GitHub Pages liefert das automatisch.
- **Performance**: App-Start aus dem Cache (offline) soll praktisch verzögerungsfrei sein. Vanilla JS ohne Framework-Overhead erreicht das ohne gesonderte Optimierung.
- **Datenpersistenz/Robustheit**: Kein Datenverlust bei normalem Gebrauch (regelmäßige Nutzung verhindert iOS-Cache-Löschen nach Inaktivität). Zusätzlich bittet `app.js` bei jedem Start um dauerhaften Speicher (`navigator.storage.persist()`), solange er nicht gewährt ist. Der Browser entscheidet darüber, und gegen manuelles Löschen der Website-Daten oder Geräteverlust hilft nur der JSON-Export ([ADR 0034](decisions/0034-export-import-json-backup.md)). Kein Verlassen auf Netzwerk für Datenintegrität, da kein Backend existiert.
- **Browser-/Geräte-Scope**: Ausschließlich Safari auf iOS (Home-Screen-Standalone-Modus) — keine Cross-Browser- oder Desktop-Kompatibilität nötig oder getestet.
- **Wartbarkeit**: Code soll auch ohne tiefe Programmierkenntnisse grob nachvollziehbar bleiben (mit ausschlaggebend für [ADR 0001](decisions/0001-vanilla-js-ohne-framework.md)).
- **Bewusst nicht relevant für den MVP**: Skalierung bei großen Datenmengen (Single-User, für IndexedDB unkritisch), Sicherheit/Authentifizierung (keine Netzwerk-Kommunikation, daher keine Angriffsfläche in dem Sinne — ändert sich, sobald der Sync kommt).

## Sync & Infrastruktur (geplant, noch nicht gebaut)

**Zielarchitektur:** Der Server liefert die App selbst aus (Same-Origin, relative `api/...`-Pfade), s. [ADR 0032](decisions/0032-app-vom-server-ausliefern.md).

IndexedDB bleibt auch nach Einführung eines Syncs die primäre Datenquelle ("Source of Truth") — ein späteres Backend ist reines Backup-/Persistenz-Ziel, keine Voraussetzung für die App-Nutzung. Geplanter Mechanismus: Sync über `online`/`offline`-Browser-Events, kein manueller Button. Safari unterstützt keine Background Sync API, Sync funktioniert daher nur bei aktiv geöffneter App.

Das Backend soll auf einem Raspberry Pi laufen, erreichbar über Tailscale (privates Mesh-VPN, kein offener Router-Port). **Konkrete Infrastruktur-Details (Tailnet-Name, Geräte-Hostnames, IP-Adressen, Ports, SSH-Zugang) werden bewusst nicht in diesem öffentlichen Repo dokumentiert**, sondern im separaten privaten Repo `fitlog-infra`. Grund: dieses Repo ist public.

**Nutzertrennung**: Die App wird künftig von mehreren Personen genutzt; deren Daten müssen server-seitig getrennt bleiben. Geplanter Mechanismus: Bearer-Token pro Person (vom Pi per CLI-Skript generiert, einmalig im neuen "Profil"-Tab hinterlegt), keine Passwörter/Sessions — die eigentliche Zugriffskontrolle läuft über die Tailscale-Netzwerkgrenze, der Token dient nur der Zuordnung. Details und Begründung: [ADR 0006](decisions/0006-token-basierte-nutzertrennung.md). Der Profil-Tab existiert bereits im Frontend (lokal gespeichert über `localStorage`), auch wenn der Sync selbst mangels Backend noch inaktiv ist.

**Offener Punkt vor Sync-Aktivierung**: Der Token liegt aktuell im Klartext in `localStorage` und wird im Profil-Tab unmaskiert angezeigt (`js/profile.js`, `js/views/profile.js`). Solange der Token nirgends für echte Netzwerk-Requests verwendet wird, ist das folgenlos — sobald der Sync aber tatsächlich gebaut wird, braucht es dafür ein eigenes Threat Model: Widerrufbarkeit/Rotation des Tokens, minimale Berechtigung, und eine Einschätzung, dass ein Browser-PWA-Client generell keinen vollständig XSS-sicheren Speicher für einen dauerhaft mächtigen Bearer-Token bietet. Der Token landet nicht im JSON-Backup ([ADR 0034](decisions/0034-export-import-json-backup.md), Nachtrag). Nicht vor Sync-Beginn vergessen.

**Feste Kennungen:** Workouts und Workout-Übungen haben seit Schema-Version 7 Kennungen aus Datum bzw. Übung, damit mehrere Geräte keine Doppelten erzeugen ([ADR 0051](decisions/0051-feste-kennungen-fuer-workouts.md)).

## Bekannte Abweichungen vom ursprünglichen Konzept

(Das ursprüngliche Konzept-Dokument liegt nicht im Repo.)

- **Gewicht-Eingabe**: `inputmode="decimal"` statt `inputmode="numeric"` — Scheiben-Abstufungen wie 82,5 kg brauchen eine Kommastelle, die bei `numeric` auf dem iOS-Tastenfeld fehlt. Wiederholungen bleiben bei `numeric`.


## Geteiltes Neue-Übung-Sheet

`js/exerciseCreateSheet.js` enthält Neue-Übung-/Übung-bearbeiten-Sheet samt eigenem State. Aufrufer (Workout-Tab, Statistik-Tab) übergeben Container, z-Ebene und einen `onSaved`-Callback und rufen in `unmount()` `unmountExerciseCreateSheet()` auf.

## Sheet-Schließen und Übungs-Sheet-Bausteine

Jedes Sheet/Popup schließt über `createSheetCloser()` (`js/sheet.js`): Der Closer hält das Timeout (`SHEET_CLOSE_ANIMATION_MS` 220 ms, Popups `POPUP_CLOSE_ANIMATION_MS` 150 ms, beide müssen zu `css/styles.css` passen), die View übergibt per Callback, was fachlich passiert (`setClosing`, `animate` per `paint()` oder `classList`, `finalize`). `unmount()` ruft `cancelClosers(...)`. Der Weg über Drag-to-Dismiss ist `dismissedByDrag()` (setzt nur das Flag, damit ein Backdrop-Tipp währenddessen nicht ein zweites Mal schließt). Ausnahme: das Kontextmenü des Detail-Sheets (`workout.js`) hat noch ein eigenes Timeout (Variante `immediate`). Neue Sheets/Popups nutzen den Closer; Tests in `tests/sheetCloser.test.js`.

Die Übungs-Sheets in Workout- und Statistik-Tab teilen Hülle, Suchleiste, Muskelfilter-Pille und Teil-Repaint über `js/exerciseSheetParts.js` sowie die Filterregeln über `js/exerciseFilter.js`; Zeilen, Auswahl/Favorit und Öffnen/Schließen bleiben in der jeweiligen View.

## Backup (Export/Import)

`js/backup.js` ([ADR 0034](decisions/0034-export-import-json-backup.md)) schreibt alle Daten-Tabellen der aktiven Datenbank sowie Username und Einstellungen in eine JSON-Datei und liest sie wieder ein. Der Sync-Token ist nicht Teil des Backups: `buildBackup` entfernt ihn (`stripToken`), `parseBackup` verwirft ihn aus älteren Dateien, und der Import lässt das lokale Profil unverändert (Nachtrag 2026-11-06 im ADR). Der Import ersetzt den gesamten Bestand in einer Dexie-Transaktion; die Dexie-Instanz kommt als Parameter herein, damit die Logik in Node testbar ist. Die Oberfläche (Abschnitt „Daten“ im Profil-Tab, Teilen per Web Share API bzw. Download, Vorschau im Action Sheet) liegt in `js/views/profile.js`; Funktionsbeschreibung in [features.md](features.md).

## Tests

`npm test` startet den eingebauten Node-Test-Runner (`node --test`); `fake-indexeddb` simuliert IndexedDB. Die Tests in `tests/` decken nur Datenlogik ab:

- `db.test.js` — heikle Funktionen in `js/db.js` (Löschkaskaden, Routine-Wechsel, Tages-Workout-Eindeutigkeit, Notizen)
- `backup.test.js` — Export/Import (Round-Trip, Validierung, Import schlägt fehl ohne den Bestand zu ändern)
- `pr.test.js` — PR-Berechnung (`js/pr.js`)
- `db-migration.test.js` — Schema-Upgrade von Version 5 auf 8 ohne Datenverlust
- `journal.test.js` — Merkliste: alle Schreibwege, Abbruch, Standard-Übungen, Import
- `recordIds.test.js` — feste Kennungen, alte Backups, keine Doppelten
- `exerciseStats.test.js` — Zeitraum, persönliche Bestwerte und Maximalgewicht-Serie (`js/exerciseStats.js`)
- `weeklyVolume.test.js` — Wochenvolumen, gleitender Durchschnitt und Wochen-Achse (`js/weeklyVolume.js`)
- `workoutCounts.test.js` — Kennzahlen, Wochen-/Monatsbalken, wählbare Jahre, Y-Achse (`js/workoutCounts.js`)
- `lineChart.test.js` — Achsen, Labels, Zeit-Achse, Punkt-Auswahl (`js/lineChart.js`)
- `muscleStats.test.js` — Frequenz/Sätze pro Muskel (`js/muscleStats.js`)

`tests/setup.js` stellt `Dexie` und die IndexedDB-Fälschung bereit. Die Oberfläche ist nicht abgedeckt und wird weiterhin manuell im Browser geprüft.
