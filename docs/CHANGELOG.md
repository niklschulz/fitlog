# Changelog

Format angelehnt an [Keep a Changelog](https://keepachangelog.com/). Ein Eintrag pro nennenswerter Änderung, neueste zuerst.

## 2026-12-26 (Hinweistexte)

### Changed
- Rückfragen erscheinen als deckendes Blatt mit Symbol, größerer Frage und grüner Aktion, wenn nichts verloren geht ([ADR 0059](decisions/0059-rueckfrage-als-sheet.md)).
- Hinweise und Rückfragen sprachlich überarbeitet: leere Listen heißen einheitlich „vorhanden“, die Rückfragen zum Löschen einer Übung und zum Verbinden eines Geräts sind kürzer. `CACHE_NAME` auf `fitlog-v308`.

## 2026-12-26 (Zahlenschreibweise)

### Changed
- Alle Zahlen in der App stehen mit Dezimalkomma und Tausenderpunkt („72,5 kg“, „11.219 kg“). Die Felder für Gewicht und Reps sind Textfelder mit Zahlentastatur; sie nehmen Komma und weiterhin auch einen Dezimalpunkt an, „1.250“ gilt als Tausendzweihundertfünfzig. Neu: `js/numbers.js`. `CACHE_NAME` auf `fitlog-v307`.

## 2026-12-26 (Profil: neue Gestaltung)

- Profil-Tab neu gestaltet: Synchronisierung mit Status-Icon (grün, grau, rot), Einstellungen mit −/+ in zwei Karten, Export/Import als Listenzeilen mit Icon, neuer Bereich „App“ mit Hantel und Version. `css/tailwind.css` neu gebaut, `CACHE_NAME` auf `fitlog-v306`.
- Der eigene Server zeigt neben der Version die Commit-Nummer ([ADR 0058](decisions/0058-commit-nummer-vom-server.md)). Neu: `js/build.js`.

## 2026-12-26 (Profil: Einstellungen und Daten)

### Changed
- Profil-Tab: Der Block mit den beiden Zahlenfeldern hat die Überschrift „Einstellungen“. „Wochenziel (Trainingstage pro Woche)“ heißt „Workouts pro Woche“, beide Erklärungstexte sind kürzer. Der Erklärungstext im Bereich „Daten“ entfällt. `CACHE_NAME` auf `fitlog-v305`.

## 2026-12-26 (Bereich Synchronisierung)

### Changed
- Profil-Tab: Der Bereich „Abgleich“ heißt jetzt „Synchronisierung“ und ist auch ohne eigenen Server sichtbar („Kein Tailscale-User verbunden“). Neue Statusmeldungen: „Synchronisiert“, „Server nicht erreichbar“, „Kein Tailscale-User verbunden“, „Unzulässiger Tailscale-User“, „Veraltete App-Version“, „Unbekannter Fehler“; Zeitangabe „Letztes Backup: TT.MM.JJJJ HH:MM Uhr“. `CACHE_NAME` auf `fitlog-v304`.

## 2026-12-26 (Doppeltes Scrollen)

### Fixed
- Seit der undurchsichtigen Statusleiste war die installierte App höher als der Bildschirm: Erst nach zweimaligem Scrollen war das Seitenende zu sehen. `min-h-screen` an `#app` entfernt. `CACHE_NAME` auf `fitlog-v303`.

## 2026-12-26 (Unscharfe Überschriften)

### Fixed
- In der installierten App unter iOS 27 verschwammen die Seitenüberschriften im Weichzeichner unter der Statusleiste. Die Statusleiste ist nicht mehr durchsichtig ([ADR 0057](decisions/0057-statusleiste-nicht-durchsichtig.md)). Wirkt erst nach neuem Hinzufügen zum Home-Bildschirm, vorher Backup exportieren. `CACHE_NAME` auf `fitlog-v302`.

## 2026-12-25 (Betrieb vorbereiten)

### Added
- Container-Datei und tägliche Kopie der Datenbank ([ADR 0056](decisions/0056-betrieb-im-container.md)).
- Rückfrage, bevor ein Gerät erstmals mit einem Konto verbunden wird.

## 2026-12-25 (Abgleich in der App)

### Added
- Die App gleicht sich mit dem eigenen Server ab; der Profil-Tab zeigt Status und letzten Zeitpunkt ([ADR 0055](decisions/0055-abgleich-in-der-app.md)). Ohne Server ändert sich nichts. Schema-Version 9, `CACHE_NAME` auf `fitlog-v301`.

### Removed
- Profil mit Benutzername und Token.

## 2026-12-25 (Abgleich auf dem Server)

### Added
- `POST api/sync`: führt die Änderungen mehrerer Geräte zusammen und liefert nur Neues. Die App nutzt ihn noch nicht ([ADR 0054](decisions/0054-zusammenfuehren-auf-dem-server.md)).

## 2026-12-25 (Server-Grundgerüst)

### Added
- Server unter `server/`: liefert die App aus, erkennt Personen an der Tailscale-Identität, Befehl `fitlog-user` zum Freischalten und Sperren. Noch ohne Abgleich und noch nicht in Betrieb ([ADR 0053](decisions/0053-server-und-zugang-ueber-tailscale.md)). An der App ändert sich nichts.

## 2026-12-25 (Merkliste für den Abgleich)

### Added
- Vorbereitung für den Abgleich: Jede Änderung und jedes Löschen wird in der neuen Tabelle `changes` notiert, Schema-Version 8 ([ADR 0052](decisions/0052-merkliste-fuer-den-abgleich.md)). Für die Nutzung ändert sich nichts. `CACHE_NAME` auf `fitlog-v300`.

## 2026-12-25 (Feste Kennungen für Workouts)

### Changed
- Vorbereitung für den Abgleich: Workouts und ihre Übungs-Einträge haben feste Kennungen aus Datum bzw. Übung. Schema-Version 7 stellt vorhandene Daten um, auch beim Import älterer Backups ([ADR 0051](decisions/0051-feste-kennungen-fuer-workouts.md)). `CACHE_NAME` auf `fitlog-v299`.

## 2026-12-23 (Zahlen in den Wochenbalken)

### Changed
- Workouts-Diagramm: Auch in **3M** steht die Anzahl oben in jedem Balken. `CACHE_NAME` auf `fitlog-v298`.

## 2026-12-23 (Workouts-Diagramm mit 3M und 1J)

### Changed
- Statistik-Tab: Die Karte „Workouts pro Woche“ heißt jetzt **Workouts** und hat einen Schalter **3M/1J**. 3M zeigt 12 statt 8 Wochen, 1J die Workouts pro Monat eines Kalenderjahres mit Jahreswechsel und der Anzahl im Balken ([ADR 0050](decisions/0050-workouts-diagramm-wochen-und-monate.md)). `CACHE_NAME` auf `fitlog-v297`.

## 2026-11-29 (Fix: fremde Offline-Caches bleiben erhalten)

### Fixed
- Beim Update löschte der Service Worker jeden Cache außer dem aktuellen, also auch die anderer Apps unter derselben Adresse. Jetzt entfernt er nur veraltete Caches mit dem Präfix `fitlog-`. `CACHE_NAME` auf `fitlog-v295`.

## 2026-11-28 (Neues App-Icon)

### Changed
- Neues App-Icon: diagonale Hantel in `accent` auf flachem `base` statt Pixel-Hantel ([ADR 0049](decisions/0049-app-icon-hantel.md)). Griff und Innenscheiben gehen nahtlos ineinander über. Vollflächig ohne eingebackene Rundung, Manifest-Icons als `any maskable`. Erzeugt durch `scripts/build-icons.mjs`. iOS aktualisiert ein bereits hinzugefügtes Icon nicht von selbst (Entfernen + Neu-Hinzufügen). `CACHE_NAME` auf `fitlog-v294`.

## 2026-11-28 (Tabelle „Reps-Schätzung & 1RM“)

### Added
- Übungs-Statistik (Workout-Übungsseite und Statistik-Tab): ganz unten die Tabelle **Reps-Schätzung & 1RM** für 1 bis 12 Wiederholungen mit geschätztem Gewicht, Anteil am 1RM und Bestleistung samt Datum ([ADR 0048](decisions/0048-reps-schaetzung-tabelle.md)). `CACHE_NAME` auf `fitlog-v290`.

## 2026-11-28 (Datenbank-Index, Update-Prüfung ohne Verbindung)

### Changed
- Datenbank-Schema Version 6: kombinierter Index `[workoutId+exerciseId]` auf `sets` und `workoutExercises`. Die Datensätze bleiben unverändert, der Index wird beim ersten Start einmalig angelegt. Backups sind davon nicht betroffen. Test in `tests/db-migration.test.js`.

### Fixed
- Scheitert die Prüfung auf eine neue App-Version (z. B. offline), gibt es keinen unbehandelten Fehler mehr in der Konsole. `CACHE_NAME` auf `fitlog-v289`.

## 2026-11-28 (Dauerhafter Speicher, Reiter-Markierung, Aufräumen)

### Added
- Die App bittet beim Start den Browser, die lokalen Daten dauerhaft zu behalten (`navigator.storage.persist()`). Ob die Bitte gewährt wird, entscheidet der Browser; das Backup per Export ersetzt sie nicht.

### Fixed
- Die Markierung der Reiter (Segmented Control) saß nach einer Größenänderung des Fensters versetzt. Sie wird jetzt neu ausgerichtet.

### Changed
- `fake-indexeddb` (nur Tests) auf 6.2.8. `CACHE_NAME` auf `fitlog-v288`.

## 2026-11-28 (Fix: negative Y-Achse, veraltete Doku)

### Fixed
- Diagramme: Bei lauter Nullwerten (z. B. Chip „Volumen“ einer Übung mit 0 kg) zeigte die Y-Achse -1. Bei Werten ab 0 beginnt sie jetzt nie unter 0; das Volumen-Chart der Übersicht nutzt unter 1000 kg ganzzahlige Schritte. `CACHE_NAME` auf `fitlog-v287`.
- Doku `features.md` an den Stand der App angeglichen: Reiter „Statistik“ der Übungs-Detailseite, Löschen ohne bzw. mit Action Sheet, Bottom-Navigation ohne Routinen-Tab, PR-Markierungen nicht mehr als „nicht vorgesehen“ geführt.

## 2026-11-28 (Namen und Reihenfolge der Statistik-Chips)

### Changed
- Übungs-Statistik: „Maximales Gewicht“ heißt jetzt **Gewicht**, „Maximale Reps“ **Reps**. Neue Reihenfolge der Chips: 1RM, Volumen, Gewicht, Reps; beim Öffnen bleibt „Gewicht“ gewählt. `CACHE_NAME` auf `fitlog-v286`.

## 2026-11-28 (Volumen-Chip pro Trainingstag)

### Changed
- Übungs-Statistik: Der Chip **Volumen** zeigt jetzt die Summe aus Gewicht × Reps aller Sätze je Trainingstag statt des gleitenden Wochendurchschnitts; heutige Sätze erscheinen sofort ([ADR 0047](decisions/0047-volumen-chip-pro-trainingstag.md), ersetzt ADR 0046). Der Übersicht-Reiter bleibt unverändert. `CACHE_NAME` auf `fitlog-v285`.

## 2026-11-28 (Chip „Volumen“ in der Übungs-Statistik)

### Added
- Übungs-Statistik (Workout-Übungsseite und Statistik-Tab): vierter Chip **Volumen** mit dem Wochenvolumen der Übung nach der Logik des Übersicht-Reiters (gleitender Durchschnitt über 4 Wochen, nur vollständige Wochen), [ADR 0046](decisions/0046-volumen-chip-uebungsstatistik.md). Tests in `tests/weeklyVolume.test.js`.

### Changed
- Wochen-Logik des Volumen-Charts nach `js/weeklyVolume.js` verschoben, `toISODate`/`addDays`/`mondayOf` nach `js/dates.js`. Die Größen-Leiste behält beim Neuzeichnen ihre Scroll-Position und zeigt den gewählten Chip ganz. `CACHE_NAME` auf `fitlog-v284`.

## 2026-11-28 (Statistik-Reiter der Workout-Übungsseite)

### Added
- Workout-Übungsseite, Reiter „Statistik“: zeigt jetzt dieselben Statistiken wie die Übungsseite im Statistik-Tab (Zeitraum 3M/1J/Max, Verlaufsdiagramm für Maximales Gewicht, 1RM und Maximale Reps, persönliche Bestwerte) statt des Platzhalters „Statistik folgt.“. Heute eingetragene Sätze fließen beim Reiter-Wechsel sofort ein.

### Changed
- Die Statistik-Darstellung ist aus `js/views/statistics-exercise-detail.js` in das gemeinsame Modul `js/exerciseStatsPanel.js` (`createStatsPanel()`) ausgelagert; beide Seiten halten eine eigene Instanz, Zeitraum und Größe sind also je Seite unabhängig und starten bei jedem Öffnen auf 3M / Maximales Gewicht. Die Reiter der Workout-Übungsseite sind in `#detail-tabs` gekapselt, damit die Zeitraum-Auswahl nicht mit den Reitern kollidiert. `CACHE_NAME` auf `fitlog-v283`, neues Modul in der App-Shell.

## 2026-11-14 (Fix: Stangengewicht 0 kg im Scheiben-Rechner)

### Fixed
- Scheiben-Rechner: Im Stangenfeld ließ sich 0 kg nicht eingeben, das Feld sprang auf den letzten gültigen Wert (z. B. 2) zurück, weil `parseBarWeight()` Werte `<= 0` ablehnte. Jetzt sind 0 bis 50 kg gültig; leere Eingabe bleibt ungültig (sonst würde `Number('')` zu 0). Test ergänzt, ADR 0044 angepasst. `CACHE_NAME` auf `fitlog-v281`.

## 2026-11-14 (Fix: Springen des Scheiben-Rechners beim Stangenfeld)

### Fixed
- Scheiben-Rechner: Das Sheet sprang weiterhin beim Öffnen und Schließen der Tastatur. Bild-für-Bild-Auswertung einer iPhone-Aufnahme (20 fps): Die Tastatur beginnt bei etwa 508 pt, das Stangenfeld lag bei 640 bis 680 pt dahinter, deshalb scrollte iOS die ganze Seite (rund 180 px nach unten und zurück) und die bisherigen Anpassungen an die Tastaturhöhe sprangen gegenüber der animierten Tastatur. Jetzt liegt das Stangenfeld oben rechts neben dem Gesamtgewicht, also ohnehin über der Tastatur; die gesamte Tastatur-Behandlung (Visual-Viewport, Innenabstand, Timer, Scrollen) entfällt, [ADR 0045](decisions/0045-stangenfeld-oben-ueber-der-tastatur.md). Die Zeile unter der Grafik enthält nur noch „Leeren“. `css/tailwind.css` neu gebaut, `CACHE_NAME` auf `fitlog-v282`.

## 2026-11-13 (Fix: Ruckeln beim Öffnen der Tastatur im Scheiben-Rechner)

### Fixed
- Scheiben-Rechner: Beim Öffnen und Schließen der iOS-Tastatur ruckelte das Sheet. Auswertung einer iPhone-Bildschirmaufnahme Bild für Bild: Beim Fokus setzte der Schätzwert-Fallback (40 % Fensterhöhe) den unteren Abstand sofort und das Feld wurde gescrollt, das Sheet sprang nach oben, fiel mit dem ersten Visual-Viewport-Ereignis (noch Höhe 0) wieder zurück und folgte erst dann der einfahrenden Tastatur. Beim Schließen sprang der Abstand ebenfalls sofort auf 0, während die Tastatur noch sichtbar war. Jetzt folgt der Abstand ausschließlich den Visual-Viewport-Ereignissen der Tastatur-Animation (im Test gleichmäßige Schritte ohne Sprung bei Fokus und Blur). Der Schätzwert gilt erst 700 ms nach dem Fokus und nur, wenn bis dahin gar keine Tastaturhöhe gemeldet wurde. Das Stangenfeld wird erst nach Ende der Animation (250 ms Ruhe) und nur bei Bedarf gescrollt. `CACHE_NAME` auf `fitlog-v280`.

## 2026-11-13 (Fix: Tastatur im Scheiben-Rechner)

### Fixed
- Scheiben-Rechner: Beim Tippen ins Stangenfeld verdeckte die iOS-Tastatur das Sheet samt Stangenfeld, der untere Innenabstand wuchs nicht mit. Das Sheet ist jetzt in der Höhe auf den Bildschirm begrenzt, sein Inhalt scrollbar, der Innenabstand folgt der Tastaturhöhe aus der Visual-Viewport-API und das Stangenfeld wird in den sichtbaren Bereich gescrollt. Meldet iOS bei fokussiertem Feld keine Tastaturhöhe, gilt auf Touch-Geräten ein Schätzwert (40 % der Fensterhöhe). `CACHE_NAME` auf `fitlog-v279`.

## 2026-11-13 (Scheiben-Rechner)

### Added
- Übungs-Detailseite, Reiter „aktueller Tag“: neuer Icon-Button (Hantelscheibe) neben dem Notiz-Button öffnet den **Scheiben-Rechner** ([ADR 0044](decisions/0044-scheiben-rechner.md)): Bottom-Sheet mit Langhantel-Grafik (beide Seiten, olympische Scheibenfarben, Karte mit fester Größe), Gesamtgewicht unter der Überschrift, Schalter „Ungleich beladen“ (Standard aus; an = Seiten einzeln beladen, aktive Seite per Tipp auf die Grafik wählen), Scheiben 1,25 / 2,5 / 5 / 10 / 15 / 20 / 25 kg zum Antippen, maximal 8 pro Seite, Textfeld für das Stangengewicht (Start 20 kg, wird nach einer Änderung gemerkt) und „Leeren“. ✓ trägt das Gesamtgewicht ins Gewichtsfeld ein, das Sheet ist nur eine Rechenhilfe ohne Kopplung ans Feld. Neu: `js/plateSheet.js`, `js/plates.js` (Tests in `tests/plates.test.js`), `renderBarbellIcon()` in `js/utils.js`, Einstellung `plateBarWeight` in `js/settings.js`, Farb-Tokens `plate-*` in `tailwind.config.js`.

### Changed
- Der Speichern-Button der Übungs-Detailseite ist etwas schmaler (`flex-[3]` statt `flex-[4]`), damit der neue Button in die Zeile passt. `css/tailwind.css` neu gebaut, `CACHE_NAME` auf `fitlog-v278`, `js/plateSheet.js` und `js/plates.js` in der App-Shell.

## 2026-11-08 (Fix: Info-Button auf der Übungs-Detailseite)

### Fixed
- Übungs-Detailseite (Workout-Tab): Der i-Button öffnete das Übungs-Detail-Sheet unsichtbar, und nach dem Zurückgehen ließ sich die Workout-Übersicht nicht mehr scrollen. Ursache: `isolation: isolate` auf `#view-container` (seit v260) schloss alle dort eingefügten Sheets in einen Stacking-Context unterhalb der Seiten-Ebene (`#page-layer`, z-8) ein. Das Sheet war damit verdeckt, blieb offen und hielt die Scroll-Sperre (`lockBodyScroll()`). Betroffen war auch das Notiz-Sheet der Detailseite. Die Isolation sitzt jetzt je `.segmented-control` statt am ganzen Container (löst weiter das Problem der Reiter-Beschriftungen aus v260). `CACHE_NAME` auf `fitlog-v270`.

## 2026-11-08 (Verlaufs-Diagramm ohne Einzelpunkte)

### Added
- Statistik-Übungs-Seite: dritter Größen-Chip **1RM** im Verlaufs-Diagramm (bester Brzycki-Schätzwert je Trainingstag, Kopfzeile nur Wert mit einer Nachkommastelle + Datum, ganzzahlige Y-Achse). Reihenfolge der Chips: Maximales Gewicht, 1RM, Maximale Reps. `computeOneRmSeries()` in `js/exerciseStats.js`, Test ergänzt; ADR 0043 mit Nachtrag. `CACHE_NAME` auf v268.
- Statistik-Übungs-Seite: zweiter Größen-Chip **Maximale Reps** im Verlaufs-Diagramm (Einzelsatz mit den meisten Wiederholungen je Trainingstag, Gleichstand: höheres Gewicht, Gewicht 0 zählt mit; Kopfzeile "10 Reps (110 kg)", ganzzahlige Y-Achse). `computeMaxRepsSeries()` in `js/exerciseStats.js`, Test ergänzt; ADR 0043 mit Nachtrag.

### Changed
- Statistik-Übungs-Seite: Größen-Chips haben mehr Abstand zum Diagramm und zum unteren Kartenrand (`py-2`). `CACHE_NAME` auf v269.
- Statistik-Übungs-Seite: Der Größen-Chip „Maximales Gewicht“ unter dem Diagramm hat jetzt die Form der Muskel-Chips (`rounded-full px-3 py-1`, aktiv `bg-accent text-base`, sonst `bg-white/[0.08] text-ink`). `css/tailwind.css` neu gebaut.
- **Konvention für alle Diagramme:** kleinste Y-Beschriftung genau auf der X-Achse, größte direkt unter der Trennlinie (kein Polster mehr). `buildYAxis()` erweitert die Domäne auf ganze Tick-Schritte (Parameter `padRatio`/`flatHalfSpan` entfallen); gilt für das Verlaufs-Diagramm der Übungsseite und das Volumen-Chart, im Balkendiagramm „Workouts pro Woche“ sitzen die Beschriftungen mittig auf den Gitterlinien. In `design-system.md` und ADR 0043 (Nachtrag) festgehalten.
- Statistik-Übungs-Seite: Das Verlaufs-Diagramm zeigt in allen Zeiträumen (3M/1J/Max) nur noch die Linie, keine Punkte je Datensatz. Auswahl per Tippen/Wischen und senkrechte Hilfslinie bleiben. `renderChartDots()`/`.chart-dot` entfernt, neu `renderChartGuide()` in `js/lineChart.js`; ADR 0043 um Nachtrag ergänzt. `CACHE_NAME` auf v267.

## 2026-11-07 (Verlaufs-Diagramm auf der Statistik-Übungsseite)

### Added
- Statistik-Übungs-Seite, Reiter „Statistik“: neue Diagramm-Karte über den Bestwerten mit dem Verlauf des **Maximalen Gewichts** (ein Punkt pro Trainingstag, zeitlich proportional, Zeitraum 3M/1J/Max wie der Reiter der Seite). Tippen oder Wischen wählt einen Punkt, die Kopfzeile zeigt Gewicht, Wiederholungen und Datum. Darunter eine scrollbare Größen-Leiste (vorerst ein Chip). `computeMaxWeightSeries()` in `js/exerciseStats.js`, Tests in `tests/exerciseStats.test.js`. Entscheidungen: [ADR 0043](decisions/0043-verlaufs-diagramm-und-gemeinsame-linien-komponente.md)

### Changed
- Neue gemeinsame Bausteine `js/lineChart.js` (Y-Achse, Label-Auswahl, Markup, Zeit-Achse); das Volumen-Chart im Übersicht-Reiter nutzt sie, Optik und Berechnung unverändert. Neue Datumsvariante `dayMonthShort` in `js/dates.js`, Tests in `tests/lineChart.test.js`. `css/tailwind.css` neu gebaut, `CACHE_NAME` auf `fitlog-v266`

## 2026-11-07 (Specs aus dem Repo entfernt)

### Removed
- `docs/specs/` (`notizen-spec.md`, `statistik-tab-spec.md`) ist entfernt; Entscheidungen stehen in den ADRs ([ADR 0035](decisions/0035-notizen-pro-uebung-und-tag.md) für Notizen) und in `features.md`. Verweise in README, `architecture.md`, `features.md`, ADR 0035 und Code-Kommentaren angepasst. `CACHE_NAME` auf `fitlog-v265`

## 2026-11-07 (1RM in den Persönlichen Bestwerten)

### Added
- Die 1RM-Zeile der Statistik-Übungs-Seite zeigt jetzt den besten geschätzten Wert im gewählten Zeitraum (Brzycki: Gewicht × 36 / (37 − Reps)). Es zählen Sätze mit 1–10 Wiederholungen und Gewicht > 0; Anzeige mit einer Nachkommastelle plus Datum, bei Gleichstand der früheste Satz. Kein 1RM-Badge an Sätzen. Entscheidungen: [ADR 0042](decisions/0042-einrm-brzycki.md). `CACHE_NAME` hochgezählt

## 2026-11-07 (Farben nur einmal anlegen)

### Changed
- Die Farbliste in `tailwind.config.js` ist jetzt die einzige Quelle: Ein Plugin erzeugt daraus `--color-<name>` und `--rgb-<name>` als CSS-Variablen. Alle Hex-/`rgba()`-Kopien in `css/styles.css` (Verläufe, Glas-Effekte, Nav, Platzhalter) sowie in `js/reorder.js` und `js/swipeBack.js` verwenden sie bzw. `black`. Neues Token `accent-soft` (`#E5F3DE`). Optik unverändert. Begründung: [ADR 0041](decisions/0041-farben-als-css-variablen.md)
- `npm run check` (Prüfung 10) meldet auch `rgb()`/`rgba()` mit festen Zahlen, außer reinem Weiß/Schwarz. `CACHE_NAME` hochgezählt

## 2026-11-07 (Fix: Reiter-Hinterlegung beim Zurückwischen)

### Fixed
- Statistik-Tab: Beim Zurückwischen von einer Übungsseite fehlte die hellgraue Hinterlegung des aktiven Reiters, bis die Animation zu Ende war. `positionSegmentedIndicator()` (`js/utils.js`) setzte Position/Breite erst im nächsten Frame, das nach `refreshUnder()` geklonte Abbild (`js/swipeBack.js`) lag genau in dieser Lücke. Der Indikator wird jetzt zusätzlich sofort positioniert. `CACHE_NAME` auf `fitlog-v262`.

## 2026-11-07 (Fix: Reiter-Beschriftungen auf Übungs-Unterseite)

### Fixed
- Statistik-Tab: Beim Öffnen einer Übung blieben die Beschriftungen der Reiter (Übersicht/Übungen) über der Unterseite stehen, weil die Segmented-Tabs (`z-10`) über der Seiten-Ebene (`z-8`) lagen. `#view-container` bildet jetzt einen eigenen Stacking-Context (`isolation: isolate`). `CACHE_NAME` auf `fitlog-v260`.

## 2026-11-07 (Audit-Block 8: Repo-Prüfskript)

### Added
- `scripts/check-repo.js`, aufrufbar mit `npm run check` (Optionen `--schnell`, `--mit-tests`, `--basis=<ref>`, `--hilfe`): zehn Prüfungen (App-Shell vollständig, `CACHE_NAME` gegenüber `origin/main` hochgezählt, `css/tailwind.css` und `js/vendor/dexie.min.js` aktuell, Secret-/Infra-Scan, Dateien und Pfade, die nicht ins Repo gehören, Markdown-Links, ADR-Konsistenz, verbotene Muster im App-Code, hartkodierte Farben) plus optional `npm test`. Nur Node-Bordmittel, kein Netzwerk, nicht in `APP_SHELL`; Exit-Code 1 bei Fehlern, Warnungen brechen nicht ab. `tests/check-repo.test.js` deckt die reinen Prüffunktionen ab. [ADR 0040](decisions/0040-repo-pruefskript.md); `CLAUDE.md` und `README.md` nennen den Befehl.

## 2026-11-07 (Audit-Block 7, Schritt 1–5: gemeinsame Bausteine)

### Changed
- Filterlogik der Übungslisten (Suche, Muskelgruppe) in neuer `js/exerciseFilter.js` (`filterExercises`), von Workout- und Statistik-Übungs-Sheet genutzt; `tests/exerciseFilter.test.js`.
- Neuer Helfer `createSheetCloser()` in `js/sheet.js` (Schließen + Timeout + Abbruch in `unmount()`); erster Nutzer ist das Link-Sheet im Profil. `tests/sheetCloser.test.js`. `CACHE_NAME` auf `fitlog-v259`. Rollback-Punkt: Git-Tag `pre-bausteine-v257`.
- Alle Sheets und Popups in `workout.js` (Kalender, Routinen-Sheet samt Menüs, Routinen-Picker, Roster-Menü, Übungs-Sheet, Muskelfilter, Detail-Sheet) und `statistics.js` (Muskelgruppen-Sheet, Übungs-Sheet, Muskelfilter) schließen über `createSheetCloser()`; `unmount()` ruft `cancelClosers()`. Neue Konstante `POPUP_CLOSE_ANIMATION_MS` (150 ms) ersetzt `ROUTINE_PICKER_CLOSE_ANIMATION_MS`/`FILTER_CLOSE_ANIMATION_MS`. Kontextmenü des Detail-Sheets bleibt vorerst bei eigenem Timeout.
- Übungs-Sheet: Hülle, Suchleiste, Muskelfilter-Pille und Teil-Repaint kommen aus neuer `js/exerciseSheetParts.js` (vorher in beiden Views kopiert); `renderDropdownIcon` nach `js/utils.js`. Das Workout-Übungs-Sheet hat jetzt wie das der Statistik `role="dialog"`/`aria-label="Übungen"`. `workout.js` 2617 → 2416 Z., `statistics.js` 1196 → 1100 Z.

### Fixed
- Alle Sheets mit Drag-zum-Schließen: Das `closing`-Flag wird gesetzt, ein Tipp aufs Backdrop währenddessen löst kein zweites Schließen (doppeltes `unlockBodyScroll()`) aus.

## 2026-11-06 (Audit-Block 6: Standardisierung im Code)

### Changed
- Datumsformatierung zentral in neuer `js/dates.js` (`parseISODate`, `formatDate(dateStr, variante)` mit zehn benannten Varianten, `formatDateDotted`, `yearMonthOf`, `addMonths`); `db.js`, `muscleStats.js`, `exerciseStats.js`, `noteSheet.js` und alle Views nutzen sie, lokale Kopien von `addMonths`/`yearMonthOf`/`formatDateDE` entfernt. Ausgaben unverändert; `tests/dates.test.js`.
- Neues Token `bg-popup` (`#363636`) ersetzt `bg-[#363636]`; das Muskelgruppen-Filter-Popup (identisch in Workout- und Statistik-Tab) kommt aus `renderMuscleFilterPopup()` in `js/utils.js`. `css/tailwind.css` neu gebaut.
- Kommentar zu `liftedBackground` in `js/reorder.js` (Spiegel von `highlight`).

### Fixed
- `escapeHtml` escapet jetzt auch `"` und `'` (reine String-Ersetzung statt DOM): Werte in `value="…"`/`aria-label="…"` konnten Attribute verlassen. IDs in `data-*`-Attributen und Gewicht/Reps/Einstellungswerte in Templates laufen ebenfalls durch `escapeHtml`. `tests/escapeHtml.test.js`. `CACHE_NAME` auf `fitlog-v257`.

## 2026-11-06 (Audit-Block 5: Testmodus entfernt)

### Removed
- Testmodus (ADR 0024) vollständig zurückgebaut: `js/testmode.js` gelöscht, "Entwicklung"-Bereich im Profil-Tab entfernt, `js/db.js` öffnet wieder fest `fitlog`, `js/app.js` ohne Seed-Aufruf, `CALENDAR_SHEET_MIN_MONTH` in `js/views/workout.js` wieder fest `'2026-01'`. Zusätzlich entfernt: `-testdaten` im Backup-Dateinamen und Testdaten-Hinweis im Import-Dialog, Kommentarverweis in `js/backup.js`.
- Datenbank `fitlog`, Schema und echte Daten unverändert; kein Bereinigungscode für die Reste von `fitlog-test`/`localStorage`-Flags auf Geräten, die den Testmodus genutzt haben.

### Changed
- `docs/`: ADR 0024 als zurückgebaut markiert (Nachtrag), Testmodus-Erwähnungen in `architecture.md`, `features.md`, ADR 0034 und `notizen-spec.md` entfernt. `CACHE_NAME` auf `fitlog-v256`.

## 2026-11-06 (Audit-Block 4: Design-System als Referenz)

### Changed
- `docs/design-system.md` von einem Iterations-Tagebuch (676 Zeilen) zu einer kurzen, am Code geprüften Referenz umgebaut (Farben, Typografie, Radien, Abstände, Navigation, Komponenten-Muster, Bewegung, globale Regeln, bewusst Nichtverwendetes). Der vollständige alte Inhalt liegt unverändert in `docs/archiv/design-system-verlauf.md`; Verweise auf alte Iterations-Abschnitte in Changelog, `architecture.md` und ADRs zeigen jetzt dorthin.
- Doku an den Code angepasst: Stepper-Buttons sind `w-8 h-8 rounded-lg bg-raised` (nicht rund, nicht `bg-base`), Chips `px-3 py-1`, Notiz-Sheet `bg-base`. Reine Doku-Änderung, `CACHE_NAME` unverändert.

## 2026-11-06 (Audit-Block 3: Doku auf Ist-Stand)

### Changed
- `docs/architecture.md`: Projektstruktur vollständig (u. a. `actionSheet.js`, `exerciseCreateSheet.js`, `exerciseInfo.js`, `exerciseStats.js`, `noteSheet.js`, `settings.js`, `swipeBack.js`, `testmode.js`, beide Detail-Sub-Views, `tests/`), neue Abschnitte zu Backup, Testmodus und Tests.
- `docs/features.md`: Statistik-Abschnitt aufgeräumt (Reiter „Übungen“ ist kein Platzhalter mehr, Überschriften in richtiger Reihenfolge), 1RM als vorgemerkte Erweiterung, Backup im MVP-Scope.
- Specs nach `docs/specs/` verschoben (`notizen-spec.md`, `statistik-tab-spec.md`), Links angepasst; `statistik-tab-spec.md` auf Ist-Stand gebracht.
- Alle ADRs haben eine Statuszeile (`**Status:** Gültig | Überholt durch … | Teilweise überholt durch …`); Konvention in `CLAUDE.md` beschrieben. Verweise auf das nicht im Repo liegende Konzept-Dokument in ADR 0002/0008/0010 und `CLAUDE.md` gekennzeichnet. Löschen-Regel in `CLAUDE.md` in Unterpunkte gegliedert (Inhalt unverändert). Kein App-Code geändert, `CACHE_NAME` bleibt `fitlog-v255`.

## 2026-11-06 (Audit-Block 2: Token nicht mehr im Backup)

### Changed
- Das JSON-Backup enthält den Sync-Token nicht mehr (`stripToken` in `js/backup.js`; Username bleibt). Der Import lässt das lokale Profil unverändert (vorher: Profil aus Datei übernommen bzw. gelöscht) und verwirft Tokens aus älteren Dateien. Nachtrag in [ADR 0034](decisions/0034-export-import-json-backup.md). Bei einem Gerätewechsel muss das Profil einmal neu verknüpft werden. `CACHE_NAME` auf `fitlog-v255`

## 2026-11-06 (Audit-Block 1: Schutz und Ordnung)

### Changed
- `.claude/` in `.gitignore` aufgenommen (lokale Vorschau-Konfiguration, soll nicht ins öffentliche Repo).
- Veraltete Kommentare in `js/db.js` und `js/views/workout-exercise-detail.js` angepasst: Löschen läuft seit [ADR 0029](decisions/0029-action-sheet-saetze-und-uebung-entfernen.md) über das Action Sheet statt `confirm()`. Keine Logikänderung. `CACHE_NAME` auf `fitlog-v254`

## 2026-11-06 (Unterseiten in eigener Seiten-Ebene, Wisch-Zurück-Umbau)

### Fixed
- Nach dem Zurückwischen von der Übungs-Detailseite ließ sich die Liste auf iOS nicht scrollen (nur Gummiband, schwarzer Bereich dahinter). Vermutete Ursache: Detailseite und Liste teilten sich den Scroll-Container, der beim Wechsel ausgeblendet, verschoben und neu befüllt wurde. Die Detailseiten (Workout und Statistik) liegen jetzt in einer eigenen Seiten-Ebene `#page-layer` über der Übersicht, deren Container die ganze Zeit sichtbar und unberührt bleibt (`js/swipeBack.js`: `openPage()`, `removePageLayer()`, `wireSwipeBack({ container, onBack, refreshUnder })`). Details und Begründung: [ADR 0039](decisions/0039-seiten-ebene-fuer-unterseiten.md)

### Changed
- `listScrollTop`-Wiederherstellen in `workout.js`/`statistics.js` entfällt, ebenso `onRestore`/`restore` der Detailseiten (abgebrochene Geste schiebt die Ebene nur zurück). Notiz-Sheet der Workout-Detailseite öffnet in `#view-container`, `lockBodyScroll()` sperrt auch `#page-layer`. `CACHE_NAME` auf `fitlog-v253`. Rollback-Punkt: Git-Tag `pre-page-layer-v252`

## 2026-11-06 (Abhängigkeiten: Tailwind 3.4.19, fake-indexeddb 6.2.7)

### Changed
- Die beiden offenen Dependabot-PRs (#2 tailwindcss 3.4.17 → 3.4.19, #3 fake-indexeddb → ^6.2.6, installiert 6.2.7) auf dem aktuellen `main` eingespielt statt die alten PRs zu mergen. `css/tailwind.css` neu gebaut (unverändert), `npm test` grün. `CACHE_NAME` auf `fitlog-v252`

## 2026-11-06 (Wisch-Zurück: Scroll-Container wird nicht mehr verschoben)

### Fixed
- Nach dem Zurückwischen auf iOS war die Workout-Seite weiterhin nicht vollständig gezeichnet, der erste Wisch nach oben löste das Gummiband aus. Der echte Scroll-Container (`#view-container`) bleibt jetzt die ganze Geste über unverschoben und unsichtbar; den Parallax-Versatz der Übersicht übernimmt ein Abbild von ihr (`under` in `js/swipeBack.js`), sobald sie gezeichnet ist. Nach der Geste wird die Scrollposition zusätzlich einen Frame lang um 1 px versetzt und zurückgesetzt, damit iOS die native Position abgleicht. `CACHE_NAME` auf `fitlog-v251`

## 2026-11-06 (Bottom-Nav: kein Hochscrollen mehr vor dem Tab-Wechsel)

### Fixed
- Beim Tippen auf die Bottom-Nav scrollte der aktuelle Tab erst sichtbar nach oben, bevor der neue erschien (Flackern). Ursache: `showView()` (`js/app.js`) setzte `scrollTop = 0` direkt nach dem Start von `render()`, das aber asynchron zeichnet - der alte Inhalt war dann noch zu sehen. Jetzt wird erst zurückgesetzt, wenn `render()` fertig gezeichnet hat (`statistics.render()` gibt dafür sein `paint()`-Promise zurück). `CACHE_NAME` auf `fitlog-v250`

## 2026-11-06 (Wisch-Zurück: Übersicht danach vollständig gezeichnet)

### Fixed
- Nach dem Zurückwischen (und Zurück-Pfeil) auf iOS war die Workout-Übersicht nur für den sofort sichtbaren Ausschnitt gezeichnet, der Rest blieb leer und der erste Wisch nach oben löste nur das Gummiband aus. Ursache: `will-change: transform` auf dem Scroll-Container selbst plus Scrollposition, die gesetzt wurde, während er ausgeblendet/transformiert war - iOS behielt danach die alte Kachel-Aufteilung. `will-change` entfällt am Container (bleibt an Abbild/Abdunklung), und `resetContainerStyles()` (`js/swipeBack.js`) erzwingt am Ende per kurzem `display:none` ein vollständiges Neuzeichnen und stellt die Scrollposition wieder her (ersetzt den Overflow-Trick aus v247). `CACHE_NAME` auf `fitlog-v249`

## 2026-11-06 (Profil-Tab: App-Name und Version)

### Added
- Profil-Tab: ganz unten "Fitlog · Version N" (N aus dem Namen des aktuellen Service-Worker-Caches, `caches.keys()`). So ist erkennbar, ob der Service Worker die neueste Fassung schon geholt hat. `css/tailwind.css` neu gebaut, `CACHE_NAME` auf `fitlog-v248`

## 2026-11-04 (Routinen-Sheet: Inhalt von der Bottom-Nav verdeckt)

### Fixed
- Routinen-Sheet (Liste und "Routine bearbeiten"/"Neue Routine"): Unten abgeschnitten wurde der letzte Eintrag auch bei ganz nach unten gescrolltem Inhalt von der über das Sheet gehobenen Bottom-Nav verdeckt. Das Padding unten am scrollenden Container (`#routines-sheet-content`) ist jetzt `+112px` statt `+32px` (wie bei den Übungs-Sheets). Nicht im Browser verifiziert. `CACHE_NAME` auf `fitlog-v246`

## 2026-11-04 (Info-Sheet: Bearbeiten/Löschen wirkt auf die Detailseite)

### Fixed
- Übungs-Detailseite: Wird die Übung über das per Info-Button geöffnete Sheet umbenannt, aktualisiert sich die Überschrift sofort (`refreshTitle()`). Wird sie gelöscht, zeichnet sich die Seite nach dem Schließen des Sheets neu (`refresh()`): zurück zur Tagesübersicht, falls der Eintrag weg ist, sonst "Gelöschte Übung" mit den erhaltenen Sätzen. `CACHE_NAME` auf `fitlog-v236`

## 2026-11-04 (Info-Button auf der Übungs-Detailseite)

### Added
- Übungs-Detailseite (Workout-Tab): Glass-Info-Button ("i") rechts oben in der Kopfzeile. Er öffnet das bestehende Übungs-Detail-Sheet (primäre/sekundäre Muskeln, inkl. Bearbeiten/Löschen-Menü bei eigenen Übungen). `workout.js` übergibt dafür den Callback `onOpenInfo` an `workout-exercise-detail.js`. `CACHE_NAME` auf `fitlog-v247`

## 2026-11-04 (Wisch-Zurück: Buttons wurden beim Auflegen des Fingers heller)

### Fixed
- Beim Auflegen des Fingers im linken Randstreifen wirkten Buttons heller bzw. grau (z. B. der ausgegraute "Löschen"-Button). Ursache: Das schon beim Auflegen vorab gebaute Abbild der Seite (`prepare()` in `js/swipeBack.js`) war am Wrapper per `visibility: hidden` versteckt, der Klon darin aber ausdrücklich `visibility: visible` und lag damit sichtbar über der echten Seite - halbtransparente Elemente wurden doppelt gezeichnet. Der Klon erbt die Sichtbarkeit jetzt vom Wrapper. Geprüft per Pixelvergleich der Button-Zeile vor/während/nach dem Auflegen (gleich). Das Markieren ist davon getrennt (nächster Eintrag). `CACHE_NAME` auf `fitlog-v245`

## 2026-11-04 (Kein Markieren in der App)

### Fixed
- Wer den Finger länger im Randstreifen der Wisch-Zurück-Geste (oder irgendwo sonst) auflegte, markierte auf iOS die ganze Seite blau (Buttons wirkten dabei verändert) und bekam Lupe und "Kopieren/Nachschlagen"-Menü. Markieren und Callout sind jetzt app-weit abgeschaltet (`user-select: none`, `-webkit-touch-callout: none` in `css/styles.css`). Ausnahme: Eingabefelder und das contenteditable-Notizfeld, dort ausdrücklich `user-select: text`. `CACHE_NAME` auf `fitlog-v244`

## 2026-11-04 (Seiten-Übergänge wie in iOS)

### Changed
- Übungs-Detailseite (Workout-Tab) und Statistik-Übungsseite: Öffnen, Zurück-Pfeil und Wisch-Zurück nutzen dieselbe iOS-Schiebe-Bewegung (`js/swipeBack.js`, [ADR 0038](decisions/0038-ios-seitenuebergaenge.md)). Vorher: Skalieren+Ausblenden beim Öffnen, Abwärts-Gleiten beim Zurück-Pfeil.
- Wisch-Zurück: Die echte Übersicht wird schon beim Ziehen darunter gezeichnet (Versatz um 1/3 der Breite, abdunkelnde Ebene, dezenter Kantenschatten) statt leerem Hintergrund. Die Entscheidung beim Loslassen folgt iOS: Fling nach rechts (≥ 1 Bildschirmbreite/s) = zurück, nach links = bleiben, sonst die Hälfte des Wegs. Das Ausgleiten ist eine gedämpfte Feder, die mit der Fingergeschwindigkeit startet.
- Bleibt die Seite stehen, baut `onRestore()` die Detailseite mit erhaltenem Zustand (Reiter, Satz-Auswahl, Zeitraum, Scroll-Position) wieder auf.
- Abbilder übernehmen innere Scroll-Positionen (z. B. Kalender-Streifen) und getippte Eingabewerte.
- Bei "Bewegung reduzieren" gehen Pfeil und Wisch ohne Animation zurück. `CACHE_NAME` auf `fitlog-v243`

## 2026-11-04 (Wisch-Zurück: Zurück-Animation lief nicht)

### Fixed
- Wisch-Zurück: Beim Loslassen sprang die Übersicht hart herein, statt dass das Abbild der Seite hinausglitt und die Übersicht von links einlief. Ursache: `onBack()` ruft über `unmount()` `unwireSwipeBack()` auf, und das räumte Abbild, Beobachter und Einlauf-Animation sofort wieder ab. Eine laufende Zurück-Animation übersteht das Abräumen jetzt (`committing` in `js/swipeBack.js`).
- Beide Animationen (Abbild hinaus, Übersicht herein) starten erst, wenn die Übersicht fertig gezeichnet und gelayoutet ist (`offsetHeight`-Layout vorab). Deren Aufbau blockierte sonst die ersten Animations-Bilder (Messung bei 4-fach gedrosselter CPU: Blockade vor dem Start statt mittendrin, danach gleichmäßige 16-ms-Bilder). `CACHE_NAME` auf `fitlog-v242`

## 2026-11-04 (Wisch-Zurück: Ruckeln behoben)

### Fixed
- Wisch-Zurück (`js/swipeBack.js`): Beim Ziehen ruckelte die Seite auf dem iPhone, weil iOS bei schrägen Wischbewegungen parallel vertikal scrollen bzw. das Gummiband auslösen durfte (Randstreifen hatte `touch-action: pan-y`). Der Streifen nutzt jetzt `touch-action: none` plus `touchmove`-`preventDefault`, die Seite ist während der Geste nicht scrollbar, die Position wird höchstens einmal pro Frame geschrieben (`requestAnimationFrame`) und die Ebene (`will-change`) schon beim Auflegen des Fingers angelegt. `CACHE_NAME` auf `fitlog-v241`

## 2026-11-04 (Wisch-Zurück wie in iOS)

### Added
- Übungs-Detailseite (Workout-Tab) und Statistik-Übungsseite: Wisch vom linken Bildschirmrand nach rechts geht zurück, wie der Zurück-Pfeil. Die Seite folgt dem Finger (mit Schatten), beim Loslassen entscheidet Weg (> 40 % der Breite) oder Geschwindigkeit; sonst federt sie zurück. Beim Zurückgehen gleitet ein Abbild der Seite nach rechts hinaus, während die Übersicht mit leichtem Parallax-Versatz von links einläuft. Neues Modul `js/swipeBack.js`, [ADR 0037](decisions/0037-wisch-zurueck-geste.md). `withViewTransition()` kennt dafür `'none'`. `CACHE_NAME` auf `fitlog-v240`

## 2026-11-04 (Infokasten mit Notiz zur Übung auf der Detailseite)

### Added
- Übungs-Detailseite, Reiter "aktueller Tag": ganz unten ein Infokasten "Notiz zur Übung" mit der dauerhaften Notiz (`exercises.note`, [ADR 0036](decisions/0036-notiz-zur-uebung.md)), nur wenn vorhanden und nur lesbar. Die Notiz zum Workout-Tag unter den Satz-Zeilen bleibt unverändert. Nach Änderung der Notiz im Info-Sheet aktualisiert sich der Kasten beim Schließen des Sheets. `CACHE_NAME` auf `fitlog-v239`

## 2026-11-04 (Übungs-Detail-Menü: Reihenfolge)

### Changed
- "⋮"-Menü des Übungs-Detail-Sheets: "Notiz hinzufügen/bearbeiten" steht jetzt an erster Stelle, danach "Bearbeiten" und "Löschen". `CACHE_NAME` auf `fitlog-v238`

## 2026-11-04 (Notiz zur Übung im Übungs-Detail-Sheet)

### Added
- Übungs-Detail-Sheet: dauerhafte Notiz pro Übung (nicht zu verwechseln mit der Notiz pro Übung und Tag). Erfassen über das "⋮"-Menü ("Notiz hinzufügen/bearbeiten") im bestehenden Notiz-Sheet, Anzeige ganz unten im Sheet und im Info-Reiter der Statistik-Übungsseite. Neues optionales Feld `exercises.note`, `setExerciseNote()` in `js/db.js`, [ADR 0036](decisions/0036-notiz-zur-uebung.md). Tests ergänzt (`tests/db.test.js`)

### Changed
- `openNoteSheet()` (`js/noteSheet.js`) nimmt optional `saveNote`, `z` und `dateISO: null` (keine Datumszeile) entgegen
- Standard-Übungen: Das "⋮"-Menü im Übungs-Detail-Sheet erscheint jetzt auch bei ihnen, mit dem Notiz-Eintrag als einzigem Eintrag. `CACHE_NAME` auf `fitlog-v237`
## 2026-11-06 (Workout-Liste: Scrollen nach Zurück von der Detailseite)

### Fixed
- Nach dem Zurückgehen von der Übungs-Detailseite ließ sich die Workout-Liste auf iOS nicht direkt hochscrollen (Gummiband wie bei Scrollposition 0). Ursache: `scrollIntoView` für den Wochenstreifen verstellte den Scroll-Container, die native iOS-Scrollposition lief nach der View-Transition auseinander. Jetzt scrollt nur der Wochenstreifen selbst, und der Container wird nach dem Wiederherstellen der Position sowie nach Ende der Wisch-Zurück-Geste (`resetContainerStyles()` in `js/swipeBack.js`) neu synchronisiert. `CACHE_NAME` auf `fitlog-v247`

## 2026-11-01 (Notiz-Sheet: Seite springt nicht mehr hoch)

### Fixed
- Notiz-Sheet: Beim Öffnen der Tastatur scrollte iOS die ganze Seite samt Sheet nach oben (Kopfzeile außer Sicht, Textfeld zu groß). Ursache: `focus()` startete, während das Sheet per Slide-Animation noch unterhalb des Bildschirms lag, und iOS scrollte dorthin. Jetzt `focus({ preventScroll: true })` plus ein Sicherheitsnetz (`window.scrollTo(0, 0)` bei Viewport-Scroll). `CACHE_NAME` auf `fitlog-v234`

## 2026-11-01 (Notiz-Sheet: Tastatur öffnet wieder)

### Fixed
- Notiz-Sheet: Die Tastatur ging nicht mehr automatisch auf. Ursache: `openNoteSheet()` las Übung/Workout/Eintrag per `await` aus der DB, bevor `focus()` lief - iOS öffnet die Tastatur nur, wenn `focus()` noch in der Tipp-Geste läuft. Das Sheet öffnet jetzt synchron, Name, Datum und Notiz kommen aus dem Seiten-State der Detailseite. `CACHE_NAME` auf `fitlog-v233`

## 2026-11-01 (Notiz-Icon)

### Changed
- Notiz-Icon (`renderNoteIcon()` in `js/utils.js`) ist jetzt ein Quadrat mit Stift ("square.and.pencil"-Form) statt eines Dokuments. Stift mittiger in der Öffnung des Quadrats. `CACHE_NAME` auf `fitlog-v232`

## 2026-11-01 (Notiz-Sheet: Textmarkierung)

### Fixed
- Notiz-Sheet: Die iOS-Markierungsgriffe ließen sich nicht über mehrere Wörter ziehen. Ursache: `lockBodyScroll()` (`js/sheet.js`) verhindert per `preventDefault` jedes `touchmove` außerhalb von `.bottom-sheet-scroll`, das Eingabefeld lag außerhalb. Das Feld trägt jetzt die Klasse `bottom-sheet-scroll`. `CACHE_NAME` auf `fitlog-v230`

## 2026-11-01 (Notiz-Sheet: Tastatur)

### Changed
- Notiz-Sheet: Eingabefeld ist jetzt ein `contenteditable="plaintext-only"`-Element statt eines `<textarea>`, damit iOS die Formular-Leiste (Pfeile/Haken) über der Tastatur nicht einblendet (Limit 500 Zeichen und Platzhalter per JS/CSS nachgebaut). Das Sheet reicht jetzt auch bei offener Tastatur bis zum unteren Bildschirmrand (Tastaturhöhe als `padding-bottom` statt verschobenem `bottom`). `CACHE_NAME` auf `fitlog-v229`

## 2026-11-01 (Notizen pro Übung und Tag)

### Added
- Notizen pro Übung und Workout-Tag ([ADR 0035](decisions/0035-notizen-pro-uebung-und-tag.md)): neues Feld `note` an `workoutExercises`, `setWorkoutExerciseNote()` in `js/db.js`. Erfassen über einen Notiz-Icon-Button in der Button-Zeile der Übungs-Detailseite und ein Bottom-Sheet (`js/noteSheet.js`, ✓ speichert, ✕ verwirft). Anzeige nur lesbar auf der Roster-Karte und im Verlauf-Reiter (auf 3 Zeilen gekürzt) sowie vollständig unter den Satz-Zeilen der Detailseite (`renderNote()`/`renderNoteIcon()` in `js/utils.js`)
- Tests für Notiz und Schutzregel in `tests/db.test.js`

### Changed
- "Löschen"-Button der Detailseite 25 % schmaler (Speichern : Löschen : Notiz = 4 : 3 : 1)
- Einträge mit Notiz werden von Routine-Wechsel/-Entfernen/-Löschen und Übung-Löschen wie begonnene Übungen behalten; kein "⋮"-Button mehr an Einträgen mit Notiz; Haken-Rücknahme im Übungs-Sheet fragt auch bei reiner Notiz per Action Sheet nach. `getExerciseSetHistory()` liefert zusätzlich `note` je Tag. `CACHE_NAME` auf `fitlog-v228`, `js/noteSheet.js` in der App-Shell

## 2026-10-24 (Scroll-Position im Statistik-Tab)

### Changed
- Statistik-Tab: Nach dem Öffnen einer Übungs-Seite und der Rückkehr steht der Übungen-Reiter wieder an derselben Scroll-Position (analog zum Workout-Tab). `CACHE_NAME` auf `fitlog-v227`

## 2026-10-24 (Scroll-Position der Übungsliste)

### Changed
- Workout-Tab: Nach dem Öffnen einer Übung und der Rückkehr zur Tagesübersicht steht die Liste wieder an derselben Scroll-Position (`state.listScrollTop`, gesichert beim Öffnen der Detailseite, wiederhergestellt in `paint()`). Außerdem scrollt der Wochen-Kalender (`scrollIntoView` nach jedem Paint) die Seite nicht mehr vertikal zurück nach oben. `CACHE_NAME` auf `fitlog-v226`

## 2026-10-24 (Stepper-Buttons grau hinterlegt)

### Changed
- Die −/+-Stepper-Buttons der Übungs-Detailseite (Gewicht/Reps) sind jetzt grau hinterlegt (`bg-raised` statt `bg-base`, dieselbe Farbe wie der sekundäre Button "Speichern") und wirken dadurch wie echte Buttons statt wie reine Symbole; Form eckig mit leichter Rundung (`rounded-lg`, 8px), sichtbar 32px (`w-8 h-8`) mit per `::after` auf 44px erweiterter Trefferfläche (`.stepper-btn` in `css/styles.css`). `CACHE_NAME` auf `fitlog-v225`

## 2026-10-24 (Übungs-Detailseite: Titel zentriert)

### Changed
- Titel der Übungs-Detailseite (Workout-Tab) jetzt zentriert und kleiner: `text-card-title` (16px/600) statt `text-screen-title` (21px/700), Kopfzeile als `grid grid-cols-[44px_1fr_44px]` mit leerer rechter Spalte - dasselbe Muster wie die Sheet-Kopfzeilen. Gleiches gilt für die Statistik-Übungsseite (`js/views/statistics-exercise-detail.js`). `CACHE_NAME` auf `fitlog-v222`

## 2026-10-24 (Scroll-Leiste ausgeblendet)

### Changed
- Scroll-Leiste app-weit ausgeblendet (`scrollbar-width: none` und `::-webkit-scrollbar { display: none }` in `css/styles.css`), Scrollen bleibt unverändert. `CACHE_NAME` auf `fitlog-v220`

## 2026-10-24 (Übung nach Satz-Löschen wieder unbegonnen)

### Fixed
- Wurde der letzte Satz einer Übung gelöscht, blieb sie dauerhaft „begonnen“ (`startedAt` nie zurückgesetzt): kein „⋮“-Menü, feste Position vorn, nicht umsortierbar, anderes Layout. `deleteSet()` (`js/db.js`) setzt `startedAt` jetzt auf `null`, sobald kein Satz der Übung im Workout mehr übrig ist; sie kehrt an ihre ursprüngliche Stelle (`order`) zurück. Neu: `resetStartedWithoutSets()` heilt bereits hängende Altlasten beim Laden des Workout-Tabs. Tests in `tests/db.test.js`. `CACHE_NAME` auf `fitlog-v219`

## 2026-10-24 (Scrollen im Container)

### Changed
- Gescrollt wird jetzt in `#view-container` statt im Dokument (`#app` ist Viewport-hoch, s. `css/styles.css`). Das Gummiband-Überscrollen bleibt erhalten, wirkt aber nur auf den Inhalt - Top-Scrim und Bottom-Nav bleiben dabei stehen (vorher schob das Dokument-Gummiband den Scrim am Seitenende nach oben weg). `overscroll-behavior-y: none` wieder entfernt. `lockBodyScroll()` sperrt zusätzlich `#view-container`, Reorder-Auto-Scroll nutzt ihn statt `document.scrollingElement`. `CACHE_NAME` auf `fitlog-v218`

## 2026-10-24 (Statusleisten-Scrim, zweite Nachbesserung)

### Changed
- `.top-scrim` ohne Blur, nur noch abdunkelnder Verlauf (0.7, unterste 32px laufen aus), reicht 20px weiter nach unten (unter die Safe-Area). Gummiband-Überscrollen per `overscroll-behavior-y: none` auf `html`/`body` abgeschaltet, weil es das Fixed-Layer am Seitenende nach oben wegschob. `CACHE_NAME` auf `fitlog-v217`

## 2026-10-24 (Statusleisten-Scrim, Nachbesserung)

### Fixed
- `.top-scrim` war zu deckend (0.55 → 0.2, Blur 20 → 12px), reichte nicht ganz bis zum Bildschirmrand und wanderte beim Gummiband-Überscrollen am Seitenende mit nach oben. Jetzt 120px Überstand nach oben (`top: -120px`), Maske nur auf den letzten 16px. `CACHE_NAME` auf `fitlog-v216`

## 2026-10-24 (Statusleisten-Scrim)

### Added
- Blur-Streifen unter der iOS-Statusleiste (`.top-scrim` in `index.html`/`css/styles.css`): Beim Runterscrollen lief Inhalt direkt unter Uhr/Akku durch, weil das `safe-top`-Padding mit dem Inhalt wegscrollt. Fester Streifen in Höhe von `env(safe-area-inset-top)` mit Blur, leichter Abdunklung und weich ausgeblendeter Unterkante, analog zu `.nav-scrim` unten. `CACHE_NAME` auf `fitlog-v215`

## 2026-10-24 (Übungs-Sheet: Plus-Button & Scroll-Sperre)

### Fixed
- Plus-Button im Übungs-Sheet öffnete das „Neue Übung“-Sheet unsichtbar hinter dem Übungs-Sheet, und danach blieb der Workout-Tab nicht mehr scrollbar (Body-Scroll-Sperre nie aufgehoben, Plus danach dauerhaft wirkungslos). Ursache: die z-index-Klassen der Stapel-Sheets wurden per Template-String (`z-[${z.bg}]`) gebaut und fehlten deshalb im vorkompilierten `css/tailwind.css` (nur `z-[51]` existierte zufällig). Jetzt als Inline-Style gesetzt (`js/exerciseCreateSheet.js`, `js/views/workout.js`), unabhängig vom CSS-Build. `CACHE_NAME` auf `fitlog-v214`

## 2026-10-24 (Export/Import)

### Added
- Profil-Tab: Abschnitt „Daten“ mit **Daten exportieren** (JSON-Backup aller Trainingsdaten, Profil und Einstellungen; Teilen-Dialog bzw. Download) und **Daten importieren** (Vorschau im Action Sheet, ersetzt den kompletten Bestand atomar, danach Neuladen). Neu: `js/backup.js`, `tests/backup.test.js`, s. [ADR 0034](decisions/0034-export-import-json-backup.md). `CACHE_NAME` auf `fitlog-v213`

## 2026-10-24 (Dexie 4.4.7)

### Changed
- Dexie von 4.0.8 auf 4.4.7 aktualisiert (Dependabot-PR #1 plus manuelles Ersetzen von `js/vendor/dexie.min.js`, s. [ADR 0033](decisions/0033-dependabot-abhaengigkeiten.md)). `CACHE_NAME` auf `fitlog-v212`

## 2026-10-24 (Dependabot)

### Added
- `.github/dependabot.yml`: wöchentliche npm-Updates und Security-Advisories als Pull Requests, Tailwind-Major-Updates ausgenommen. s. [ADR 0033](decisions/0033-dependabot-abhaengigkeiten.md) (keine Änderung an der App)

## 2026-10-21 (Zielarchitektur: App vom Server ausliefern)

### Added
- [ADR 0032](decisions/0032-app-vom-server-ausliefern.md): Zielarchitektur - der Server liefert die App selbst aus (Same-Origin, relative `api/...`-Pfade). Ergebnis eines Netzwerktests mit Mac-Stub über Tailscale-HTTPS auf dem iPhone; der dafür gebaute Testknopf wurde wieder entfernt (keine Code-Änderung an der App)

## 2026-10-20 (Dexie lokal statt CDN)

### Changed
- Dexie wird aus `js/vendor/dexie.min.js` geladen statt von `cdn.jsdelivr.net`: Der blockierende Drittserver-Request beim Start (langer schwarzer Screen bei schlechtem Netz) entfällt, ebenso der `no-cors`-Sonderweg im Service Worker. s. [ADR 0031](decisions/0031-dexie-lokal.md). `CACHE_NAME` auf `fitlog-v211`

## 2026-10-20 (Offline-Start: UI ohne Styling)

### Fixed
- App startete ohne Netzwerk komplett ungestylt. Ursache: `CDN_SHELL_URLS` in `sw.js` enthielt `https://cdn.tailwindcss.com` ohne abschließenden Slash, `event.request.url` ist aber `https://cdn.tailwindcss.com/` - der `fetch`-Handler griff nie, das Skript kam nie aus dem Cache. CDN-URLs werden jetzt wie `APP_SHELL_URLS` per `new URL().href` normalisiert
- Schlägt der CDN-Precache beim Service-Worker-Install fehl, bricht der Install jetzt ab (alter Worker/Cache bleibt aktiv), statt den Fehler nur zu loggen und einen unvollständigen Cache zu aktivieren

### Changed
- Tailwind Play CDN durch vorkompiliertes `css/tailwind.css` ersetzt (Tokens jetzt in `tailwind.config.js`, `npm run build:css`), s. [ADR 0030](decisions/0030-tailwind-vorkompiliert.md). `CACHE_NAME` auf `fitlog-v210`

## 2026-10-03 (Statistik: Persönliche Bestwerte und Zeitraum)

### Added
- Reiter "Statistik" der Übungs-Seite: Tabelle "Persönliche Bestwerte" nach Vorbild der Referenz-App (Icon-Kreis, Name, rechts Wert + Datum; Überschrift links, Zeitraum rechts). Zeilen: **1RM** (bleibt vorerst leer "–"), **Gewicht** (höchstes Gewicht, mit Wiederholungen), **Volumen** (bester Einzelsatz aus Gewicht × Reps), **Reps** (meiste Wiederholungen, mit Gewicht). Bei Gleichstand zählt der früheste Satz, Gewicht 0 und ungültige Sätze zählen nicht (wie bei den PR-Markierungen)
- Zeitraum-Auswahl 3M / 1J / Max oben auf dem Reiter, gilt für alle Statistiken der Übung (startet bei jedem Öffnen auf 3M, bleibt beim Reiter-Wechsel erhalten). Kalendermonate/-jahre rückwärts ab heute
- `js/exerciseStats.js` (`getRangeStart()`, `computePersonalBests()`) mit Tests in `tests/exerciseStats.test.js`

### Changed
- Bestwerte-Tabelle: Gewicht und Reps nutzen dieselben Formen wie die PR-Markierungen als Outline-Variante (`renderPRIcon(..., { outline: true })` in `js/utils.js`, Stärke 1.75 wie 1RM/Volumen); Zeitraum und Datumsangaben zeigen das Jahr immer
- Zeitraum-Auswahl als gemeinsame Quelle `renderRangeControl()`/`RANGE_TABS` in `js/utils.js`, genutzt vom Volumen-Chart der Übersicht und der Übungs-Seite. `CACHE_NAME` auf `fitlog-v209`

## 2026-10-03 (Statistik: Info-Reiter der Übungs-Seite)

### Added
- Reiter "Info" der Statistik-Übungs-Seite zeigt denselben Inhalt wie das Übungs-Detail-Sheet im Workout-Tab (Primäre/Sekundäre Muskeln)

### Changed
- Inhalt des Detail-Sheets nach `renderExerciseInfo()` in `js/exerciseInfo.js` ausgelagert (vorher `renderExerciseDetailSheetContent()` in `workout.js`): eine gemeinsame Quelle, künftige Änderungen wirken in beiden Stellen. `CACHE_NAME` auf `fitlog-v206`

## 2026-10-03 (Statistik: Übungs-Seite)

### Added
- Tipp auf eine Übung im Statistik-Tab, Reiter "Übungen", öffnet eine Übungs-Seite (`js/views/statistics-exercise-detail.js`) im Aufbau der Workout-Übungsseite: Zurück-Pfeil, Übungsname, Reiter "Statistik", "Verlauf", "Info". "Verlauf" ist dieselbe Darstellung wie in der Workout-Übungsseite (`renderExerciseHistory()` aus `workout-exercise-detail.js`), "Statistik" und "Info" sind noch Platzhalter. `CACHE_NAME` auf `fitlog-v205`

## 2026-10-03 (Alle Bestätigungen als Action Sheet)

### Changed
- Die drei verbliebenen `confirm()`-Dialoge (Profil entfernen, Routine löschen, Übung löschen) nutzen jetzt `showActionSheet()` mit roter, passend beschrifteter Aktion ("Profil entfernen", "Routine löschen", "Übung löschen") und "Abbrechen". Texte unverändert. Damit gibt es in der App keine nativen Dialoge mehr. `CLAUDE.md` angepasst. `CACHE_NAME` auf `fitlog-v204`

## 2026-10-03 (Action Sheet beim Entfernen von Übungen mit Sätzen)

### Added
- `js/actionSheet.js`: eigenes Action Sheet im SwiftUI-Stil (Nachricht, rote Aktion, abgesetzte "Abbrechen"-Karte). `.action-sheet` in `css/styles.css`
- `removeExerciseWithSetsFromWorkout()` in `js/db.js` mit Test

### Changed
- Übungs-Sheet (Workout): Haken zurücknehmen bei Übung mit gespeicherten Sätzen zeigt statt `alert()` das Action Sheet "Sätze und Übung entfernen" / "Abbrechen". Erste Aktion löscht Sätze dieses Tages und den Roster-Eintrag, s. [ADR 0029](decisions/0029-action-sheet-saetze-und-uebung-entfernen.md). `CACHE_NAME` auf `fitlog-v203`

## 2026-10-03 (Workout: Haken im Übungs-Sheet grün und umschaltbar)

### Changed
- Übungs-Sheet: der Haken ist jetzt grün (`bg-accent`) statt ausgegraut und bleibt antippbar. Erneutes Antippen entfernt die Übung wieder aus dem Tages-Workout bzw. dem Routinen-Entwurf. Hat die Übung im Workout bereits mindestens einen gespeicherten Satz, erscheint stattdessen eine native Fehlermeldung (`alert()`), die Übung bleibt abgehakt. Das "⋮"-Kontextmenü der Roster-Karte bleibt unverändert. `CACHE_NAME` auf `fitlog-v201`

## 2026-10-03 (Workout: Übungs-Sheet fügt sofort hinzu)

### Changed
- Übungs-Sheet (Workout-Tab, ebenso im Routinen-Entwurf): Tipp aufs Kästchen fügt die Übung sofort hinzu, die Zeile wechselt auf das deaktivierte Häkchen-Badge, das Sheet bleibt für weitere Auswahl offen. "Hinzufügen"-Button und Auswahl-State entfallen. Entfernen weiter über das "⋮"-Kontextmenü der Roster-Karte. Eine über "+" neu angelegte Übung wird ebenfalls sofort hinzugefügt (vorher vorausgewählt). Roster hinter dem Sheet aktualisiert sich beim Schließen. `CACHE_NAME` auf `fitlog-v201`

## 2026-10-03 (Statistik: Favoriten-Stern im Übungs-Sheet)

### Changed
- Statistik-Tab, Übungs-Sheet: Auswahl-Kästchen durch einen Favoriten-Stern ersetzt (Akzentgrün gefüllt = Favorit). Der Stern speichert sofort, "Hinzufügen"-Leiste entfällt. Im Reiter "Übungen" erscheinen alle Favoriten; Stern erneut antippen nimmt sie wieder heraus. Über "+" neu angelegte Übungen werden automatisch Favorit. `CACHE_NAME` auf `fitlog-v199`

## 2026-10-03 (Statistik: Übungen-Reiter)

### Changed
- Neue-Übung-/Übung-bearbeiten-Sheet aus `js/views/workout.js` nach `js/exerciseCreateSheet.js` ausgelagert (eigener State, `openExerciseCreateSheet({ container, editExerciseId, z, onSaved })`), damit Workout- und Statistik-Tab dasselbe Sheet nutzen und Änderungen überall wirken. Verhalten im Workout-Tab unverändert

### Added
- Statistik-Tab, Reiter "Übungen": alphabetische Liste aller Übungen als Buttons im Stil der unbegonnenen Roster-Karte im Workout-Tab (`bg-surface rounded-card`). Zeilenhöhe 68px wie im Workout-Tab (12px Padding + 44px Inhalt). Noch ohne Klick-Aktion.
- Die Liste zeigt nicht automatisch alle Übungen: sie startet leer, darunter der Textlink "Alle Übungen" öffnet ein Übungs-Sheet (Suche, Muskelgruppen-Filter, Mehrfachauswahl, "Hinzufügen") — kompakte Variante des Workout-Tab-Sheets ohne Detail-/Neue-Übung-Sheets. Bereits gelistete Übungen zeigen ein deaktiviertes Häkchen. Rechts oben "+" öffnet das Neue-Übung-Sheet; die neue Übung erscheint vorausgewählt. Auswahl liegt geräte-lokal in `js/settings.js` (`statsExerciseIds`). `CACHE_NAME` auf `fitlog-v199`

## 2026-10-02 (Muskelgruppen-Sheet)

### Added
- Statistik-Tab: Tipp auf eine Muskelgruppe in "Frequenz pro Muskelgruppe" öffnet ein Bottom-Sheet mit dem Gruppennamen als Titel, Glass-Schließen-Button rechts oben und der Tabelle "Frequenz pro Muskel" für die einzelnen Muskeln der Gruppe. Gruppen mit nur einem Muskel zeigen ein leeres Sheet
- Tabelle im Sheet sitzt in einer eigenen optischen Karte (aufgehellte Fläche auf dem Sheet)
- `unmount()` in `js/views/statistics.js`: setzt Scroll-Sperre und Nav-z-index zurück, wenn bei offenem Sheet der Tab gewechselt wird. `CACHE_NAME` in `sw.js` auf `fitlog-v194`

### Hinweis
- Erstes Sheet mit Schließen-Button rechts statt links, s. [ADR 0028](decisions/0028-muskelgruppen-sheet.md)

## 2026-10-02 (Frequenz pro Muskelgruppe: Benennung und Zeitraum-Hinweis)

### Changed
- Überschrift "Frequenz pro Muskelgruppe", Spaltenkopf "Muskelgruppe"
- Zeitraum-Hinweis als Fußzeile in der Karte mit Info-Icon, ausgeschrieben ("Durchschnitt der vergangenen 8 Wochen") statt neben der Überschrift
- Spaltenbreiten angepasst, damit "Muskelgruppe" auch bei 375px Breite nicht an "Sätze/Wo" stößt
- Trennlinie unter der Tabellen-Kopfzeile entfernt und Abstand zwischen Kopfzeile und Tabelle verkleinert (24 → 12px), mehr Abstand zwischen Tabelle und Zeitraum-Hinweis. `CACHE_NAME` in `sw.js` auf `fitlog-v192`

## 2026-10-02 (Frequenz pro Muskel: Muskelgruppen statt Einzelmuskeln)

### Changed
- Tabelle "Frequenz pro Muskel" zählt jetzt je Muskelgruppe (7 Zeilen, alphabetisch) statt je Einzelmuskel, ohne Zwischenüberschriften; ein Satz zählt pro Gruppe höchstens einmal
- Zeitraum-Text "Ø der vergangenen 8 Wochen", Spaltenkopf "Sätze/Wo" (ohne "Ø"), größerer Abstand zwischen den Wertespalten
- Genau zwei Zeilenformate, nur der Hintergrund wechselt — untrainierte Gruppen werden nicht mehr gedämpft. `CACHE_NAME` in `sw.js` auf `fitlog-v189`

## 2026-10-02 (Frequenz pro Muskel)

### Added
- Statistik-Tab: Tabelle "Frequenz pro Muskel" unter dem Volumen-Chart — Ø Sätze und Trainingstage pro Woche für alle 18 Muskeln, gegliedert nach Muskelgruppen, über die letzten 8 abgeschlossenen Wochen (bei kürzerer Historie entsprechend weniger). Untrainierte Muskeln gedämpft, Zeilen bereits als Buttons für eine spätere Detailansicht vorbereitet
- Neues Modul `js/muscleStats.js` (reine Berechnung) mit Tests in `tests/muscleStats.test.js`, Datenzugriff über `getMuscleStatsData()` in `js/db.js`. `CACHE_NAME` in `sw.js` auf `fitlog-v188`, neues Modul in die App-Shell aufgenommen

### Hinweis
- Regeln und Abweichungen (eigene Wochen-Mittelung statt der des Volumen-Charts, Einzelmuskeln mit Gruppen-Zwischenüberschriften) in [ADR 0027](decisions/0027-frequenz-pro-muskel.md)

## 2026-10-02 (Volumen-Chart: eine Datenreihe für alle Zeitraum-Reiter)

### Fixed
- Volumen-Chart (Statistik-Tab): Die Linie endet in 3M, 1J und Max jetzt am selben Punkt mit demselben Wert wie die KPI-Zahl. Alle Reiter zeigen denselben wöchentlichen 4-Wochen-Durchschnitt, nur unterschiedlich lange Ausschnitte (13 / 52 Wochen / alles) — die frühere Monats-Aggregation für 1J/Max entfällt. `CACHE_NAME` in `sw.js` auf `fitlog-v187`

### Changed
- Prozent-Veränderung steht in eigener Zeile unter der KPI-Zahl und nennt ihren Bezugspunkt ("seit KW 27" / "seit Okt 25")

### Hinweis
- Begründung in [ADR 0026](decisions/0026-volumen-chart-eine-datenreihe.md), löst die Monats-Aggregation aus ADR 0023 ab

## 2026-10-01 (PR-Markierungen an Sätzen)

### Added
- Persönliche Rekorde werden direkt am Satz markiert (Badge **GEWICHT** bzw. **REPS**) — in der Roster-Zeile des Workout-Tabs sowie im Tages- und Verlauf-Reiter der Übungs-Detailseite. Reine Berechnung in der neuen Datei `js/pr.js` (`computePRs()`), geladen über `getPRsForExercises()` in `js/db.js`, kein Schema-Wechsel, nichts gespeichert. Neue Tests in `tests/pr.test.js`. Im Tages-Reiter der Detailseite (ohne Karte) ist das Badge um 16 px vom rechten Rand eingerückt, wie in den Karten. `js/pr.js` in `APP_SHELL`, `CACHE_NAME` in `sw.js` auf `fitlog-v186`

### Hinweis
- Regeln und bewusste Abweichungen von der Feature-Spezifikation (kein Cache, Reihenfolge über `createdAt`, Icon-Größe) in [ADR 0025](decisions/0025-pr-markierungen.md)

## 2026-10-01 (Karten-Überschriften in text-label-large)

### Changed
- Karten-Überschriften "Workouts pro Woche", "Volumen" (Statistik-Tab) und "Entwicklung" (Profil-Tab) jetzt `text-label-large text-muted` (fett) statt `text-body text-muted` — neues Muster "Karten-Überschrift" in `docs/design-system.md`. `CACHE_NAME` in `sw.js` auf `fitlog-v184`

## 2026-10-01 (Statistik: deckende Balken und dunklere Trennlinien)

### Changed
- Trennlinien in den Statistik-Karten (unter der Zähler-/KPI-Zeile, zwischen den Zähler-Spalten) jetzt dunkler in `#1A1A1A` (neues Design-Token `divider`, nach Live-Vergleich mit `#303030` und Schwarz gewählt) statt `white/10` — vorher kaum von den Diagramm-Gitterlinien zu unterscheiden
- Balken der nicht-aktuellen Wochen im Diagramm "Workouts pro Woche" jetzt deckend in `#637456` (neues Design-Token `accent-muted`, `index.html`) statt halbtransparent `bg-accent/40` — optisch nahezu gleich, aber die gepunkteten Gitterlinien scheinen nicht mehr durch. `CACHE_NAME` in `sw.js` auf `fitlog-v183`

## 2026-10-01 (Testmodus: Trainingstage im Workout-Tab leer)

### Fixed
- Testdaten: Kalender im Workout-Tab markierte Trainingstage, die Tagesansicht blieb beim Aufrufen aber leer — `seedTestData()` (`js/testmode.js`) erzeugte nur Sätze, aber keine `workoutExercises`-Einträge, über die der Workout-Tab einen Tag ausschließlich listet. Jetzt pro Übung und Tag ein Roster-Eintrag (mit `startedAt`). Gesät-Flag versioniert (`fitlog:testDataSeeded:v2`), damit bereits gesäte Geräte einmalig automatisch neu säen (Trainingsdaten der Test-DB werden dafür vorher geleert). `CACHE_NAME` in `sw.js` auf `fitlog-v182`

### Hinweis
- Details in [ADR 0024](decisions/0024-testmodus-umschaltbare-datenbank.md) (zweiter Nachtrag). Live im Browser verifiziert, alle automatisierten Tests weiterhin grün

## 2026-10-01 (Doku: veraltete Tooltip-Angaben zum Volumen-Chart korrigiert)

### Fixed
- `docs/design-system.md` beschrieb beim Volumen-Chart noch einen `title`-Tooltip an jedem Datenpunkt — der ist mit dem Entfernen der Rohwert-Punkte (Hundertzweiundzwanzigste Iteration) ersatzlos weggefallen; die drei betroffenen Stellen sind jetzt als nicht mehr aktuell gekennzeichnet. Reine Doku-Änderung, kein Code betroffen

## 2026-10-01 (Testmodus: zwei Bugfixes vom echten iPhone)

### Fixed
- Testdaten im großen Kalender (Workout-Tab) nicht sichtbar — `CALENDAR_SHEET_MIN_MONTH` (`js/views/workout.js`) war fest auf `'2026-01'` begrenzt, der synthetische Testdatensatz reicht aber bewusst bis ca. 2023 zurück. Im Testmodus jetzt dynamisch aus der Test-Datensatz-Spanne abgeleitet statt einer festen Konstante — der Statistik-Tab war davon nie betroffen (liest direkt per Datumsbereich aus der DB)
- Spürbar schlechtere Performance mit aktiven Testdaten, besonders nach einer iOS-Hintergrund-Pause (langer schwarzer Bildschirm) — `seedTestData()` erzeugte seine ca. 2500 Datensätze über ebenso viele einzeln committete Dexie-Aufrufe statt einer gebündelten Transaktion; jetzt eine einzige `db.transaction(...)` (lokal gemessen: ca. 300 ms). Zusätzlich prüfte `app.js` bei jedem App-Start per `await db.workouts.count()`, ob bereits gesät wurde — ein zusätzlicher IndexedDB-Roundtrip auf dem kritischen Start-Pfad bei jedem Kaltstart; jetzt ein `localStorage`-Flag statt der DB-Abfrage

### Hinweis
- Beide Ursachen und die Fixes ausführlich in [ADR 0024](decisions/0024-testmodus-umschaltbare-datenbank.md) (Nachtrag) dokumentiert. Live im Browser verifiziert (großer Kalender zeigt jetzt 38 statt ca. 10 Monate, trainierte Tage auch vor Januar 2026 korrekt markiert; Seeding isoliert gemessen), alle 18 automatisierten Tests weiterhin grün

## 2026-09-30 (Testmodus: Schieberegler für synthetische Testdaten)

### Added
- Schieberegler "Testdaten verwenden" im Profil-Tab (neuer "Entwicklung"-Abschnitt), schaltet zwischen der echten Datenbank und einer zweiten, separaten Datenbank (`fitlog-test`) mit einem synthetischen, deterministisch erzeugten ca. 3-Jahres-Testdatensatz um — **ausdrücklich ein temporäres Entwickler-Feature**, s. [ADR 0024](decisions/0024-testmodus-umschaltbare-datenbank.md) samt Rückbau-Anleitung
- Neue Datei `js/testmode.js`: Flag-Verwaltung (`localStorage`, try/catch-abgesichert), Datenbankname-Auflösung für `js/db.js`, sowie `seedTestData()` — ca. 3 Jahre synthetisches Training mit zwei mehrwöchigen Pausen, ~12 % zusätzlich zufällig ausgelassenen Wochen, leichtem Progressive-Overload-Trend, alle 6 Standard-Übungen

### Changed
- `js/db.js` erzeugt seine Dexie-Instanz jetzt mit einem dynamisch ermittelten Datenbanknamen statt fest `'fitlog'` — bestehende Schema-Migrationen unverändert, legen dadurch bei Bedarf automatisch eine zweite, schema-identische Datenbank an
- `js/app.js`: Testdaten werden beim Start einmalig erzeugt, falls Testmodus aktiv und die Test-Datenbank noch leer ist

### Hinweis
- Bewusst minimal-invasiv umgesetzt (kein Proxy/keine Laufzeit-Indirektion, Wechsel lädt stattdessen die Seite neu) und an nur vier Stellen im Code verankert, jede mit "TESTMODUS" markiert — Ziel ist die vollständige Entfernbarkeit, sobald die App produktiv genutzt wird. Live im Browser verifiziert (Umschalten in beide Richtungen, Datenbankname/-inhalt, alle drei Volumen-Reiter, Produktiv-Datenbank bleibt unberührt), alle 18 automatisierten Tests weiterhin grün

## 2026-09-30 (Segmented-Control-Indikator: Absturz und Fehlmessung behoben)

### Fixed
- `positionSegmentedIndicator()` (`js/utils.js`) warf eine `TypeError`, wenn ihr Container fehlt (z. B. `#volume-range-control` im Statistik-Tab, nur vorhanden solange der Übersicht-Reiter aktiv ist) — brach dadurch die umgebende `async paint()` mitten in der Ausführung ab, noch vor `wireEvents()`. Konkrete Folge: Nach einem Wechsel zum Übungen-Reiter ließ sich nicht mehr zurück zu Übersicht wechseln (Klick-Handler nie angehängt). Behoben durch eine einfache `if (!container) return;`-Absicherung
- Indikator des Segmented Control war beim allerersten Rendern einer neuen Klassenkombination manchmal nicht bündig mit dem aktiven Segment bzw. deutlich zu schmal (z. B. "Übersicht" und "3M" direkt nach dem Laden des Statistik-Tabs) — Ursache: Tailwind Play CDN generiert das Stylesheet für neue Klassenkombinationen asynchron, die Messung per `getBoundingClientRect()` lief teils davor. Behoben durch eine `requestAnimationFrame()`-Verzögerung um die Mess-/Positionierungs-Logik

## 2026-09-30 (Statistik: Volumen-Chart mit Zeitraum-Reitern)

### Added
- Drei Zeitraum-Reiter im Volumen-Chart (`js/views/statistics.js`): **3M** (13 vollständige Wochen, Default), **1J** (12 Monate), **Max** (alle Monate seit dem ersten Workout) — eigene Segmented Control, s. [ADR 0023](decisions/0023-volumen-chart-zeitraum-reiter.md)
- Gleitender Durchschnitt (`computeMovingAverage()`) als Linie — 4 Wochen bzw. 3 Monate Fenster, überspringt leere Perioden statt sie als 0 zu zählen, bleibt bei einer leeren Periode flach statt abzusacken
- Neue Funktion `getWeeklyTrainingVolumes()` (`js/db.js`), ersetzt `getDailyTrainingVolumes()`
- KPI-Zeile: immer der wöchentliche gleitende Durchschnitt der letzten vollständigen Woche ("Ø Wochenvolumen", unverändert über alle drei Reiter) + prozentuale Veränderung über den jeweils sichtbaren Zeitraum (reiter-spezifisch)

### Changed
- Monatswert ist jetzt der Durchschnitt der trainierten vollständigen Wochen eines Monats, keine Summe
- Die laufende, unvollständige Woche fließt nirgends mehr ein (weder Punkt noch Durchschnitt noch KPI)
- X-Achse der Wochenansicht (3M) zeigt die Kalenderwoche ("KW 37") statt des Wochenbeginn-Datums — dasselbe Format wie im Balkendiagramm "Workouts pro Woche" darüber
- Zeitraum-Reiter kompakt (schmaler Wrapper, rechtsbündig neben der KPI-Zahl) statt über die volle Kartenbreite
- Horizontale Trennlinie unter der KPI-Zeile, dasselbe Muster wie bei "Workouts pro Woche"
- X-Achse in der Monatsansicht: **1J** zeigt jetzt Monat + zweistelliges Jahr ("Sep 26") statt nur des Monats, **Max** zeigt nur noch die vierstellige Jahreszahl ("2026") statt eines Monatskürzels — behebt die zuvor bekannte Mehrjahres-Mehrdeutigkeit
- Liniendarstellung: `stroke="currentColor"` + `class="text-accent"` statt eines festen Grautons (Linie folgt jetzt automatisch dem `accent`-Design-Token) und `vector-effect="non-scaling-stroke"` gegen unterschiedlich dicke Liniensegmente je nach Steigung
- KPI-Zahl war zuvor reiter-abhängig (wöchentlich bei 3M, monatlich bei 1J/Max) — zeigt jetzt in allen drei Reitern denselben wochenbasierten Wert; nur die Prozentanzeige bleibt reiter-spezifisch
- y-Achsen-Label-Spalte des Balkendiagramms "Workouts pro Woche" von `w-6` auf `w-8` verbreitert, damit ihr Plot-Bereich mit dem des Volumen-Charts darunter bündig ist (beide hatten zuvor unterschiedlich breite Label-Spalten und dadurch einen um 8px versetzten Plot-Start)
- Volumen-Chart bekommt zusätzlich zu den berechneten Gitterlinien eine feste Grundlinie am unteren Rand, direkt über der x-Achsen-Beschriftung — vorher war dort nur zufällig eine Linie sichtbar, je nachdem ob ein "schöner" Tick-Wert genau an den unteren Rand der gezoomten Y-Domäne fiel
- Y-Achsen-Beschriftung des Volumen-Charts zeigt ab 1000 kg jetzt ausschließlich ganze Tausender-Schritte ("4k", "5k") statt teils krummer Werte wie "4,5k" — `niceTickStep()` bekommt dafür einen optionalen `minStep`-Parameter, den `renderVolumeChart()` mit `1000` befüllt, sobald der sichtbare Wertebereich 1000 kg erreicht
- Y-Achsen-Beschriftungen beider Diagramme jetzt linksbündig zueinander ausgerichtet (zwischenzeitlich rechtsbündig, auf Nutzer-Wunsch direkt wieder zurückgestellt) — vorher endeten zwar beide Label-Spalten am selben Rand, die Ziffern selbst saßen aber an entgegengesetzten Enden ihrer Spalte und wirkten dadurch weiterhin nicht bündig
- X-Achse des Volumen-Charts zeigt bei höchstens 6 Perioden jetzt immer alle Beschriftungen statt der bisherigen festen Vier-Kappung — bei genau 5 Perioden ließ die gleichmäßige Positions-Rundung bislang eine mittendrin (z. B. "KW 37" zwischen KW 36 und KW 38), was wie eine fehlende Periode statt bewusster Verdichtung wirkte
- X-Achse des Volumen-Charts zeigt im Max-Reiter keine aufeinanderfolgenden identischen Beschriftungen mehr (z. B. zweimal "2026", wenn die gesamte "Max"-Zeitspanne noch unter einem Jahr liegt) — nur noch die jeweils erste Beschriftung eines Werts bleibt stehen
- X-Achsen-Beschriftungen des Volumen-Charts jetzt immer gleichmäßig verteilt (eigene, margin-basierte Positions-Skala nur für die Labels) — vorher waren erstes/letztes Label kantenbündig, die übrigen zentriert an ihrer echten Position, was bei vollständig gezeigten Perioden trotz gleichmäßiger Zeitabstände ungleiche Lücken ergab (eng an den Rändern, weit in der Mitte)
- Bleibt nach dem Entfernen aufeinanderfolgender Duplikate (s. o.) nur noch eine einzige Beschriftung übrig (z. B. "2026" im Max-Reiter), steht sie jetzt mittig unter dem Chart statt an ihrer ursprünglichen, kantennahen Position

### Removed
- `getDailyTrainingVolumes()` (`js/db.js`) und das tagesbasierte Volumen-Diagramm der Hunderteinundzwanzigsten Iteration
- Einzelne Rohwert-Punkte im Chart — nur noch die geglättete Durchschnittslinie sichtbar

### Hinweis
- `computeMovingAverage()` exakt gegen das Rechenbeispiel der Nutzer-Spezifikation verifiziert (Node-Skript, identische Werte). Live im Browser verifiziert (u. a. mit einem eigens erzeugten 3-Jahres-Testdatensatz: 323 Trainingstage, 1225 Sätze), alle 18 automatisierten Tests weiterhin grün. "Aufwärmsätze zählen nicht mit" aus der Spezifikation ist aktuell nicht umsetzbar (kein `isWarmup`-Feld an `sets`). Die zuvor bekannte Mehrjahres-Achsen-Mehrdeutigkeit bei "Max" ist mit der Jahreszahl-Umstellung behoben (s. ADR 0023)

## 2026-09-29 (Statistik: Diagramm "Volumen pro Trainingstag")

### Added
- Neue Funktion `getDailyTrainingVolumes()` (`js/db.js`): Tagesvolumen (Gewicht × Wiederholungen, summiert über alle Sätze/Übungen eines Tages) für Tage mit mindestens einem Satz
- Neuer Abschnitt im Statistik-Tab, Reiter "Übersicht" (`js/views/statistics.js`): Liniendiagramm der letzten `VOLUME_CHART_MAX_DAYS` (14) Trainingstage plus Durchschnittswert, an einem Referenz-Screenschot ("Weighted volume") orientiert — Kategorie-Achse (keine Nulltage), Y-Achse gezoomt auf den Wertebereich, Verbindungslinie per SVG-`<polyline>`, Punkte als separate HTML-Kreise (keine Bibliothek)

### Hinweis
- Live im Browser verifiziert (mehrere Trainingstage, einzelner Trainingstag als Sonderfall, leerer Zustand), alle 18 automatisierten Tests weiterhin grün — keine neuen Tests für diese reine Anzeige-/Aggregations-Funktion, gleiches Muster wie beim bereits ungetesteten `getTrainedDates()`

## 2026-09-29 (Verlauf zeigt jetzt auch den aktuell betrachteten Tag)

### Changed
- `getExerciseSetHistory(exerciseId)` (`js/db.js`) verliert den `excludeWorkoutId`-Parameter — der Verlauf-Reiter der Übungs-Detailseite zeigt jetzt ausnahmslos alle Tage mit erfassten Sätzen dieser Übung, einschließlich des Tages, dessen Detailseite gerade offen ist (vorher ausgeschlossen, s. [ADR 0010](decisions/0010-uebungs-detailseite.md), Nachtrag)
- `js/views/workout-exercise-detail.js` entsprechend angepasst (Aufruf ohne zweites Argument)

### Hinweis
- Reine Verhaltensänderung, keine Datenmodell-/Schema-Änderung; live im Browser verifiziert (heutiger Satz erscheint jetzt oben im Verlauf), alle 18 automatisierten Tests weiterhin grün

## 2026-09-29 (Accent-Farbe erneut geändert)

### Changed
- `accent`-Token (`index.html`, `tailwind.config`) von `#D0E256` auf `#B5EB98` geändert — betrifft alle `bg-accent`/`text-accent`/`border-accent`-Stellen automatisch
- Dieselben drei hartkodierten Nicht-Tailwind-Stellen in `css/styles.css` nachgezogen: `.icon-btn-glass-accent` (Hintergrund/Rand/Icon-Farbe) und `.nav-btn.active`

### Hinweis
- Reine Farbänderung, keine Datenlogik betroffen (alle 18 automatisierten Tests weiterhin grün)

## 2026-09-29 (Accent-Farbe geändert)

### Changed
- `accent`-Token (`index.html`, `tailwind.config`) von `#A3E635` auf `#D0E256` geändert — betrifft alle `bg-accent`/`text-accent`/`border-accent`-Stellen automatisch
- Drei hartkodierte Nicht-Tailwind-Stellen in `css/styles.css` nachgezogen: `.icon-btn-glass-accent` (Hintergrund/Rand/Icon-Farbe) und `.nav-btn.active`

### Hinweis
- Reine Farbänderung, keine Datenlogik betroffen (alle 18 automatisierten Tests weiterhin grün)

## 2026-09-27 (Segmented Control: bis zum Rand + gleitender Indikator)

### Changed
- `renderSegmentedControl()` (`js/utils.js`): das äußere Padding entfällt, das aktive Segment füllt die Karte jetzt bis zum Rand (oben/unten immer, seitlich am ersten/letzten Segment)
- Aktives Segment wird nicht mehr per `bg-highlight`-Klasse am Button markiert, sondern über ein eigenes, absolut positioniertes `.segmented-control-indicator`-Element, das beim Reiter-Wechsel gleitend zur neuen Position animiert (Slide + kurzes "Morphen", analog zum Bottom-Nav-Indikator `#nav-indicator`, s. `app.js`)
- Neue Helfer `positionSegmentedIndicator()`/`measureSegmentedIndicatorRect()` (`js/utils.js`); `js/views/statistics.js` und `js/views/workout-exercise-detail.js` messen vor jedem Tab-Wechsel die aktuelle Indikator-Position und übergeben sie an `paint()`

### Hinweis
- Reine UI-Änderung, keine Datenlogik betroffen (alle 18 automatisierten Tests weiterhin grün)

## 2026-09-27 (Erste Standard-Übungen: Pull Day)

### Added
- `BUILTIN_EXERCISES` (`js/db.js`, s. [ADR 0021](decisions/0021-standard-uebungen.md)) mit den ersten 6 vom Nutzer gelieferten Standard-Übungen (Pull Day): Romanian Dead Lift, Sitzendes Wadenheben, Brustgestütztes Rudern, Reverse Butterfly, Latzug, Bizeps Curls — weitere folgen

### Hinweis
- Reine Datenergänzung, keine Code-/Schema-Änderung — Mechanismus (Seed, Sperre) unverändert seit ADR 0021

## 2026-09-27 (Mehrere primäre Muskeln pro Übung)

### Added
- Schema-Version 5: `exercises.primaryMuscleId` (einzelner Wert) wird zu `primaryMuscleIds` (Array, multiEntry-Index) — eine Übung kann jetzt mehrere primäre Muskeln haben ([ADR 0022](decisions/0022-mehrere-primaere-muskeln.md))
- 2 neue Tests in `tests/db.test.js` (mehrere primäre Muskeln erlaubt, Duplikate/Überschneidungen abgelehnt)

### Changed
- `validateMuscleAssignment()` prüft jetzt symmetrisch auf beiden Seiten (keine Duplikate, keine Überschneidung primär/sekundär) statt nur für einen einzelnen primären Wert
- Chip-Auswahl für primäre Muskeln im Neue-Übung-/Bearbeiten-Sheet ist jetzt wie die sekundäre eine Mehrfachauswahl, gegenseitige Deaktivierung jetzt symmetrisch
- Untertitel der Übungs-Sheet-Zeile und Chips im Übungs-Detail-Sheet zeigen jetzt mehrere primäre Muskeln statt genau einem
- Muskelgruppen-Filter matcht, wenn ein beliebiger primärer Muskel einer Übung zur gewählten Gruppe gehört (vorher genau einer)

### Hinweis
- Keine Migration bestehender Testdaten (App noch nicht produktiv) — ein altes `primaryMuscleId`-Feld wird von keinem Code mehr gelesen

## 2026-09-27 (Standard-Übungen: technische Vorbereitung)

### Added
- Schema-Version 4: neues Feld `exercises.isBuiltin`, markiert eine vom Nutzer nicht veränderbare, mit der App ausgelieferte Standard-Übung ([ADR 0021](decisions/0021-standard-uebungen.md))
- Neue Konstante `BUILTIN_EXERCISES` (aktuell leer) + neue Funktion `seedBuiltinExercises()` in `js/db.js`: legt fehlende Standard-Übungen beim App-Start an und gleicht vorhandene auf den aktuellen Stand der Liste ab, idempotent, kein Lösch-Fall
- `updateExercise()`/`deleteExercise()` lehnen Standard-Übungen ab (defense in depth, zusätzlich zur UI-Sperre)
- Übungs-Detail-Sheet blendet für Standard-Übungen das "⋮"-Kontextmenü komplett aus
- 4 neue Tests in `tests/db.test.js` für den Seed-Mechanismus und die Bearbeiten-/Löschen-Sperre

### Hinweis
- `BUILTIN_EXERCISES` ist noch leer (Seed damit aktuell ein No-Op) — die eigentliche Liste der Standard-Übungen folgt als reine Datenergänzung

## 2026-09-27 (Einzelne Muskeln statt Muskelgruppen an der Übung)

### Added
- Neue Konstante `MUSCLES` (18 einzelne Muskeln in 7 Gruppen) in `js/db.js`, neue Hilfsfunktion `muscleGroupIdOf()`

### Changed
- Übungen wird jetzt ein einzelner Muskel zugeordnet (primär/sekundär) statt einer groben Muskelgruppe — Chip-Auswahl beim Anlegen/Bearbeiten, Untertitel im Übungs-Sheet und Anzeige im Übungs-Detail-Sheet zeigen jeweils den Muskel
- `MUSCLE_GROUPS` hat jetzt 7 statt 8 Einträge ("Bizeps"/"Trizeps" werden zu Muskeln unter der neuen Gruppe "Arme"), dient nur noch der Anzeige/dem Filtern
- Muskelgruppen-Filter im Übungs-Sheet matcht nur noch den primären Muskel einer Übung (vorher primär oder sekundär)

### Removed
- Keine Migration bestehender Test-Übungen — Testserver- und iPhone-Testdaten wurden vom Nutzer vorab selbst gelöscht

## 2026-09-21 (Übungs-Detail-Sheet: Muskeln, ⋮-Menü, Übung bearbeiten)

### Added
- Übungs-Detail-Sheet zeigt primären Muskel und sekundäre Muskeln ("Nicht zugeordnet" bei älteren Übungen ohne Zuordnung)
- "⋮"-Glass-Button mit Kontextmenü **Bearbeiten**/**Löschen** in der Kopfzeile
- Neue-Übung-Sheet hat einen Bearbeiten-Modus ("Übung bearbeiten", vorausgefüllt, speichert über `updateExercise()`), gestapelt über dem Detail-Sheet; aktualisiert Detail-Sheet, Übungs-Liste und einen offenen Routinen-Entwurf sofort

### Changed
- Löschen einer Übung läuft jetzt über das Menü statt über einen eigenen roten Button

### Removed
- Platzhalter-Text "Weitere Details folgen." und CSS-Klasse `.icon-btn-glass-danger`

## 2026-09-21 (Workout-Tab: unbegonnene Übungen umsortieren)

### Added
- Im Workout-Tab lassen sich noch unbegonnene Übungen (keine Sätze erfasst) per Gedrückthalten und Verschieben umsortieren (`js/reorder.js`); begonnene Übungen bleiben fest, die Regel "erste erfasste Übung rückt hinter die letzte begonnene" bleibt unverändert
- `reorderWorkoutExercises()` in `js/db.js` (mit zwei Tests in `tests/db.test.js`)
- `wireLongPressReorder()`: `edgeInsets` (Auto-Scroll-Randbereich nach innen rücken, z. B. für die Bottom-Nav), `scrollEl` auch für die ganze Seite (`document.scrollingElement`), `liftedBackground: null`

### Fixed
- `wireLongPressReorder()`: Nach einer Geste feuert der Browser beim Loslassen ein `click` — bei Zeilen mit Tap-Aktion (Roster → Detailseite) wird es jetzt einmalig abgefangen

## 2026-09-20 (Routinen-Tab entfernt)

### Removed
- Eigenständiger Routinen-Tab (`js/views/routines.js`, Nav-Button, View-Registrierung, App-Shell-Eintrag) — Routinen werden nur noch über das Routinen-Sheet im Workout-Tab verwaltet, s. [ADR 0019](decisions/0019-routinen-tab-entfernt.md)
- `reorderRoutineExercise()` in `js/db.js` (nur vom Tab-Editor genutzt)

### Changed
- Bottom-Nav hat drei Tabs (Workout, Statistik, Profil)

## 2026-09-20 (Umsortieren: Übung ließ sich nicht an die letzte Stelle legen)

### Fixed
- Beim Umsortieren per Gedrückthalten (`js/reorder.js`) ließ sich eine Zeile nicht an die letzte Stelle legen (und bei genau n Slots Versatz landete sie einen Platz zu früh) — der Vergleich für den Ziel-Index scheiterte an der Gleichheit der Mittelpunkte an der Klemmgrenze

## 2026-09-20 (Routinen-Sheet: "Entfernen" per Kontextmenü statt ✕)

### Changed
- Entwurfs-Übungen im Routinen-Sheet (Bearbeiten-Modus) haben statt des ✕-Buttons einen "⋮"-Button mit dem bestehenden Kontextmenü-Muster und dem einen Eintrag "Entfernen"

## 2026-09-20 (Routinen-Sheet: Übungen per Gedrückthalten umsortieren)

### Added
- Routinen-Sheet (Neuanlage-/Bearbeiten-Modus): Übungen lassen sich per Gedrückthalten und Verschieben umsortieren; neues Modul `js/reorder.js` (Pointer Events, Auto-Scroll am Rand), in `sw.js` App-Shell aufgenommen

## 2026-09-20 (Übungs-Sheet: Liste springt bei Auswahl nicht mehr nach oben)

### Fixed
- Übungs-Sheet: Bei jeder Auswahl/Abwahl einer Übung (und beim Öffnen/Schließen des Muskel-Filters) sprang die Liste an den Anfang zurück — `repaintExerciseSheetContentInPlace()` erzeugte den scrollenden Container `#exercise-sheet-body` jeweils als neuen DOM-Knoten; die Scrollposition wird jetzt davor gemerkt und danach wiederhergestellt

## 2026-09-14 (Routinen-Sheet-Bearbeiten-Modus: zwei Korrekturen)

### Fixed
- Routinen-Sheet wurde nach dem Hinzufügen einer Übung unnötig komplett neu gerendert (samt erneuter Slide-Animation) — das gestapelte Übungs-Sheet läuft in diesem Kontext jetzt wie das Neue-Übung-Sheet ohne globales `paint()`
- Eine neu zur Routine hinzugefügte Übung erschien nicht im Workout, wenn diese Routine für den aktuell gewählten Workout-Tag bereits ausgewählt war — wird beim Speichern jetzt nachsynchronisiert

## 2026-09-14 (Routinen-Sheet: Neuanlage-/Bearbeiten-Modus)

### Added
- "+"-Button im Routinen-Sheet öffnet jetzt einen Neuanlage-Modus (Namensfeld + "Übungen hinzufügen", öffnet das bestehende Übungs-Sheet gestapelt darüber) statt keiner Funktion
- "Bearbeiten" im Kontextmenü einer Routinen-Karte öffnet denselben Modus vorausgefüllt statt zum Routinen-Tab zu wechseln

### Changed
- Routine + Übungsliste werden als Entwurf im State gesammelt und erst beim Speichern-Haken zusammen in der DB angelegt/aktualisiert (kein sofortiges Live-Speichern wie im älteren Routinen-Tab-Editor)

### Removed
- `requestEditRoutine()`-Pending-Flag in `routines.js` (durch die neue, sheet-interne Bearbeiten-Navigation obsolet)

## 2026-09-13 (`text-body`-Zeilenabstand final auf 1.2 gesetzt)

### Changed
- `text-body`-Zeilenabstand app-weit von 1 auf 1.2 korrigiert (nach Entwurfs-Vergleich von 1.1/1.2)

## 2026-09-13 (`text-body`-Zeilenabstand verringert)

### Changed
- `text-body`-Zeilenabstand app-weit von 1.3 auf 1 verringert

## 2026-09-13 (Abstand Eingabefeld zu Erklärungstext in den Einstellungen-Karten vergrößert)

### Changed
- Abstand zwischen Eingabefeld und Erklärungstext in den beiden Einstellungen-Karten (Profil-Tab) von 4px auf 8px vergrößert — passend zum neuen Label→Feld-Abstand

## 2026-09-13 (Abstand Formularfeld-Label zu Eingabefeld vereinheitlicht)

### Changed
- Abstand zwischen `text-label-large`-Feld-Label und Eingabefeld app-weit auf einheitlich 8px (`gap-2`) gebracht (vorher uneinheitlich 4px/8px je nach Stelle) — betrifft Einstellungen-Karten und Profil-Sheet (Profil-Tab) sowie den Routine-Editor

## 2026-09-13 (Neuer Standard `text-label-large` für Formularfeld-Labels)

### Added
- Neues Typografie-Token `text-label-large` (14px, fett) für Formularfeld-Labels, abgesetzt vom kleineren `text-label` (weiterhin für Zähler-/Achsenbeschriftungen, Bottom-Nav u. Ä.)

### Changed
- Acht Formularfeld-Labels app-weit auf `text-label-large` umgestellt: Einstellungen (Standardanzahl Sätze/Wochenziel), "Angemeldet als" sowie Username/Token im Profil-Sheet, "Name"/"Primärer Muskel"/"Sekundäre Muskeln" im Neue-Übung-Sheet, "Name" im Routine-Editor

## 2026-09-13 ("Einstellungen"-Überschrift im Profil-Tab entfernt)

### Removed
- "Einstellungen"-Überschrift oberhalb der beiden Einstellungen-Karten im Profil-Tab

## 2026-09-13 ("Profil entfernen"-Button blitzte grün, Felder im Bearbeiten-Modus als Text)

### Fixed
- "Profil entfernen"-Button im Profil-Sheet färbte sich beim Klick kurz grün, bevor das Sheet schloss (Zwischen-Repaint während der Schließen-Animation berechnete den Sheet-Modus live neu aus dem bereits geleerten Profil) — Modus wird jetzt beim Öffnen des Sheets einmalig festgehalten

### Changed
- Username/Token werden im "Profil bearbeiten"-Modus als reiner Text angezeigt statt in editierbaren Feldern

## 2026-09-13 (Profil-Karte kompakt, Bearbeiten-Modus im Sheet)

### Changed
- "Angemeldet als"-Karte im Profil-Tab zeigt Token nicht mehr an, stattdessen rechts ein Stift-Button
- Stift-Button öffnet das bestehende Profil-Sheet vorausgefüllt im "Profil bearbeiten"-Modus (Titel und Aktions-Button ändern sich entsprechend)

### Removed
- Eigenständiger "Profil entfernen"-Button unterhalb der Karte — Funktion jetzt im Sheet (erreichbar über den Stift-Button)

## 2026-09-13 (Sync-Hinweistext entfernt, "Profil entfernen" grau)

### Removed
- Sync-Hinweistext ("Wird für den späteren Sync...") im Profil-vorhanden-Zustand entfernt

### Changed
- "Profil entfernen" nutzt jetzt `BTN_SECONDARY` (grau) statt `BTN_PRIMARY` (Akzentgrün)

## 2026-09-13 (text-label-Vergrößerung zurückgenommen)

### Reverted
- `text-label`-Token (`index.html`) zurück auf 11,5px (vorheriger Wert vor der 14px-Vergrößerung)

## 2026-09-13 (text-label app-weit auf 14px vergrößert)

### Changed
- `text-label`-Token (`index.html`) von 11,5px auf 14px vergrößert (Gewicht/Zeilenhöhe/Laufweite unverändert) — betrifft app-weit Bottom-Nav, Segmented Control, Feld-Labels und weitere kleine Beschriftungen

## 2026-09-13 (Einstellungen: zwei Karten, Inputs im Sheet-Fläche-Stil)

### Changed
- Die eine Einstellungen-Karte im Profil-Tab ist jetzt in zwei separate Karten geteilt (eine je Einstellung)
- Beide Einstellungen-Inputs nutzen jetzt `bg-white/[0.08]` (wie das Suchfeld im Übungs-Sheet) statt `bg-base`

## 2026-09-13 ("Profil verknüpfen"-Sheet: Titel einzeilig)

### Fixed
- Titel "Profil verknüpfen" im gleichnamigen Sheet brach auf zwei Zeilen um (Kopfzeile nutzte `grid-cols-3` mit drei gleich breiten Spalten) und saß nach einem ersten Korrekturversuch nicht mehr mittig. Auf `grid-cols-[44px_1fr_44px]` umgestellt (äußere Spalten fest auf Icon-Button-Breite statt `auto`), nur für dieses Sheet

## 2026-09-13 (Hinweistext im leeren Profil-Zustand entfernt)

### Removed
- "Noch kein Profil hinterlegt." über dem "Profil verknüpfen"-Button entfernt

## 2026-09-13 (Service-Worker-Reload stört keine offenen Sheets mehr)

### Fixed
- Behebt Bug: Sheets (z. B. "Profil verknüpfen") schlossen sich manchmal scheinbar von selbst mit Rücksprung zum Start-Tab — verursacht durch einen bedingungslosen `window.location.reload()` bei jeder Service-Worker-Übernahme, unabhängig von laufender Interaktion. Reload läuft jetzt nur noch sofort, wenn die App gerade unsichtbar ist; sonst wird er bis zum nächsten Wechsel in den Hintergrund zurückgestellt

## 2026-09-12 ("+"-Button im Routinen-Sheet für eine neue Routine)

### Added
- "+"-Button oben rechts in der Kopfzeile des Routinen-Sheets (gleiches Icon/Muster wie im Übungs-Sheet) — noch ohne Funktion, das Erstellen-Sheet folgt separat

## 2026-09-12 (Routinen-Sheet: Kontextmenü ohne vollen Seiten-Neuaufbau)

### Fixed
- "⋮"-Kontextmenü im Routinen-Sheet öffnen/schließen sowie Löschen einer Routine lösten das volle `paint()` der Workout-Seite aus (sichtbares Neu-Rendern des gesamten Sheets samt Kopfzeile). Neues gezieltes Repaint (`repaintRoutinesSheetContentInPlace()`, analog zum Übungs-Sheet) ersetzt jetzt nur `#routines-sheet-content`

## 2026-09-12 (Routinen-Karten: Sheet-Fläche-Hintergrund statt bg-surface)

### Changed
- Routinen-Karten im Routinen-Sheet nutzen jetzt `bg-white/[0.08]` (Sheet-Fläche-Variante, wie das Suchfeld im Übungs-Sheet) statt `bg-surface` — vorher kein sichtbarer Kontrast zur gleichfarbigen Sheet-Fläche

## 2026-09-12 (Routinen-Sheet: Karten mit Bearbeiten/Löschen-Kontextmenü)

### Added
- Routinen-Sheet zeigt jetzt Karten (wie eine Roster-Karte) statt reiner Listenzeilen, mit "⋮"-Kontextmenü pro Karte ("Bearbeiten"/"Löschen")
- "Bearbeiten" öffnet den bestehenden Routinen-Editor direkt für die gewählte Routine (neues `requestEditRoutine()` in `routines.js`)
- "Löschen" ruft `deleteRoutine()` mit Bestätigungsdialog auf

## 2026-09-12 ("Routinen"-Bottom-Sheet, erster Schritt Routinen-Ausbau)

### Added
- Neues Bottom-Sheet "Routinen" (Workout-Tab), erreichbar über "Alle Routinen anzeigen" im Routine-Picker-Dropdown — zeigt die Routinen-Liste (Name + Übungs-Anzahl), noch ohne Tap-Aktion

### Changed
- "Alle Routinen anzeigen" wechselt nicht mehr auf den eigenständigen Routinen-Tab, sondern öffnet das neue Sheet

## 2026-09-11 ("Profil verknüpfen" als Bottom-Sheet)

### Added
- Sign-In-Icon rechts im umbenannten "Profil verknüpfen"-Button (vorher "Profil hinzufügen")
- Neues Bottom-Sheet "Profil verknüpfen" (Username/Token, Sheet-Fläche-Input-Variante wie im Neue-Übung-Sheet) ersetzt das bisherige inline Formular
- `js/views/profile.js` exportiert jetzt `unmount()` (Body-Scroll-Sperre/Nav-z-index-Ausgleich bei offenem Sheet)

### Changed
- Profil-Tab hat jetzt nur noch zwei Zustände (kein Profil / Profil vorhanden) statt drei (der bisherige "Formular"-Zwischenzustand ist im Sheet aufgegangen)

## 2026-09-11 (Silbentrennung für text-body)

### Added
- `hyphens: auto`/`-webkit-hyphens: auto` für `text-body` (`css/styles.css`) — automatische Silbentrennung bei schmalen Breiten

## 2026-09-11 (Einstellungen-Texte neu formuliert, text-body-Zeilenabstand verringert)

### Changed
- Beide Erklärungstexte im Profil-Tab neu formuliert
- `text-body`-Token (`index.html`) von `line-height: 1.45` auf `1.3` verringert (App-weit)
- `leading-relaxed`-Utility von den beiden Erklärungstexten entfernt (kollidierte mit dem in `text-body` eingebauten `lineHeight`, je nach Tailwind-Generierungsreihenfolge)

## 2026-09-11 (Erklärungstexte: text-body statt text-label)

### Fixed
- Die beiden neuen Erklärungstexte im Einstellungen-Bereich nutzten `text-label` (600 Gewicht, für kleine Labels gedacht) statt `text-body` (400 Gewicht, "Standard-Fließtext") — als Lauftext wirkte das zu fett. Auf `text-body text-muted` umgestellt, konsistent mit allen anderen Hinweistexten in der App

## 2026-09-11 (Erklärungstexte für die beiden Einstellungsfelder)

### Added
- Kurzer Erklärungstext unter "Standardanzahl Sätze" und "Wochenziel" im Profil-Tab (`text-label text-muted`, gleiches Muster wie der Sync-Hinweistext im Profil-Bereich)

## 2026-09-11 (Einstellungen-Bereich im Profil-Tab: Standardanzahl Sätze, Wochenziel)

### Added
- Neuer Einstellungen-Bereich im Profil-Tab: "Standardanzahl Sätze" und "Wochenziel (Trainings pro Woche)" als einfache Zahlenfelder, speichern direkt bei Änderung — noch ohne Design-Feinschliff
- Neues `js/settings.js` (`localStorage`, analog zu `js/profile.js`) mit `getSettings()`/`saveSettings()`

### Changed
- Die bisher hart codierten Konstanten `DEFAULT_SET_COUNT` (Übungs-Detailseite) und `WEEKLY_GOAL` (Statistik-Tab) lesen ihren Wert jetzt aus `getSettings()` statt eines festen Defaults

## 2026-09-11 (Neues Token `bg-highlight`, aktiver Segmented-Control-Tab heller)

### Added
- Neues Farb-Token `highlight` (`#404040`, `index.html`) — hellerer Grauton für hervorgehobene Auswahl-Zustände

### Changed
- Aktiver Tab der Segmented Control (`renderSegmentedControl()` in `js/utils.js`) nutzt jetzt `bg-highlight` statt `bg-raised`

## 2026-09-11 (Segmented Control: rounded-card statt rounded-full)

### Changed
- Segmented Control (Übungs-Detailseite und Statistik-Tab, `renderSegmentedControl()` in `js/utils.js`) nutzt jetzt `rounded-card` (4px) statt `rounded-full` — Track und Segmente, keine sonstigen Änderungen

## 2026-09-11 (Workout- und Statistik-Nav-Icon neu, alle Nav-Icons größer)

### Changed
- Workout-Icon: horizontale Hantel mit echten "Gewichtsscheiben" (abgerundete Kapseln) statt der bisherigen reinen Linien-Variante
- Statistik-Icon: Liniendiagramm (Achse + ansteigende Trendlinie mit Einbruch) statt der bisherigen drei Balken
- Alle vier Bottom-Nav-Icons von 22×22px auf 26×26px vergrößert

## 2026-09-11 ("Letzter Monat" zu "Vorheriger Monat")

### Changed
- Label der dritten Zähler-Spalte im Statistik-Tab von "Letzter Monat" auf "Vorheriger Monat" geändert

## 2026-09-11 (`text-kpi` auf h1-Größe reduziert)

### Changed
- `text-kpi`-Token (`index.html`) von 34px/700/1.1 auf 21px/700/1.2 geändert — identisch zu `text-screen-title`, betrifft die Zähler-Zeile im Statistik-Tab

## 2026-09-11 (Workouts-pro-Woche: fixes Wochenfenster, Kalenderwoche als X-Achsen-Label)

### Changed
- Balkendiagramm zeigt jetzt immer genau `HISTORY_WEEKS` (8) Wochen, nicht mehr auf die Wochen seit dem ersten erfassten Training verkürzt (Nutzer-Entscheidung, Sonderfälle gestrichen)
- X-Achsen-Labels zeigen die ISO-Kalenderwoche ("KW 37") statt des Montags-Datums (neue `isoWeekNumber()` in `js/views/statistics.js`)

## 2026-09-11 (Statistik-Tab: erstes Feature "Workouts pro Woche")

### Added
- Übersicht-Reiter des Statistik-Tabs bekommt sein erstes echtes Feature: Zähler-Zeile (Diese Woche als Ziel-Fraktion, Dieser Monat, Letzter Monat) plus Balkendiagramm der letzten 8 Wochen, aktuelle Woche hervorgehoben. Zählt Tage mit mindestens einem erfassten Satz (neue `getTrainedDates()` in `js/db.js`), nicht rohe `workouts`-Zeilen (können ohne geloggten Satz entstehen). Vollständig offline, lokale Gerätezeitzone
- Neue Konstante `WEEKLY_GOAL` (`js/views/statistics.js`, Default 5) — analog zu `DEFAULT_SET_COUNT`, Grundlage für einen künftigen gemeinsamen Einstellungsbereich

### Changed
- Datumshelfer `addDays`/`daysBetween`/`mondayOf` aus `workout.js` nach `js/db.js` verschoben (jetzt auch vom Statistik-Tab genutzt)

## 2026-09-11 (Statistik-Tab: Überschrift + Reiter-Zeile, Segmented Control zentralisiert)

### Added
- Statistik-Tab (`js/views/statistics.js`) bekommt Kopfzeile `<h1 class="text-screen-title">Statistik</h1>` (Standard-Muster jedes Haupt-Tabs) und darunter eine Reiter-Zeile (Segmented Control) mit den Reitern "Übersicht"/"Übungen" — beide Reiter-Inhalte vorerst Platzhalter, Inhalt folgt separat. View folgt jetzt dem vollen `render()`/`paint()`/`wireEvents()`-Muster mit eigenem `state.activeTab`

### Changed
- Segmented-Control-Rendering aus `workout-exercise-detail.js` nach `js/utils.js` extrahiert (`renderSegmentedControl(tabs, activeKey)`, parametrisiert statt fest codierter Drei-Tabs-Liste) und dort als zweiter Anwendungsfall wiederverwendet — Markup/Klassen unverändert

## 2026-09-11 (Übungen-Tab entfernt, neuer Statistik-Tab als Platzhalter)

### Removed
- Eigenständiger "Übungen"-Tab (`js/views/exercises.js`, zweite Position in der Bottom-Nav) komplett entfernt — Übungen anlegen/löschen läuft seitdem ausschließlich über das Workout-Tab (Neue-Übung-Sheet bzw. Übungs-Detail-Sheet), perspektivisch ergänzt um eine Übungs-Verwaltung in der geplanten Routinen-Verwaltung. `updateExercise()` bleibt trotz aktuell fehlendem Aufrufer in `js/db.js` erhalten (s. [ADR 0018](decisions/0018-uebungen-tab-entfernt.md))

### Added
- Neuer "Statistik"-Tab (`js/views/statistics.js`) an derselben Position in der Bottom-Nav — vorerst reiner Platzhalter ("Statistik folgt."), Inhalt folgt separat

### Changed
- Hinweistext im Routine-Editor-Übungs-Picker ("Es gibt noch keine Übungen...") verweist jetzt auf das Workout-Tab statt auf den entfernten Übungen-Tab

## 2026-09-11 (Roster-Kontextmenü nach iOS-Referenzbild redesignt, Swipe-to-Delete wieder entfernt)

### Changed
- Kontextmenü ("Übung entfernen") nach einem iOS-Liquid-Glass-Referenzbild angepasst, konsequent mit bereits bestehenden Design-System-Bausteinen: `rounded-sheet` (26px) statt `rounded-card`, überlagernde Positionierung direkt über der Karte statt sauber darunter, Standard-`.popup-glass`-Schatten (identisch zur Bottom-Nav) statt eines eigenen Schatten-Werts — s. [ADR 0017](decisions/0017-kontextmenue-redesign-referenzbild.md)

### Removed
- Swipe-to-Delete-Geste auf den Roster-Karten (aus dem vorigen Eintrag) komplett entfernt — passte laut Nutzer-Feedback nicht zum jetzigen Kontextmenü-Muster. Das "⋮"-Menü ist wieder der einzige Weg, eine Übung aus dem Tages-Roster zu entfernen (weiterhin ohne Bestätigungsdialog)

## 2026-09-09 (Roster-Karten: Swipe-to-Delete, Kontextmenü als Liquid Glass, kein Bestätigungsdialog mehr)

### Added
- Roster-Karten im Workout-Tab lassen sich jetzt nach links wischen (klassische iOS-Lösch-Geste, s. [ADR 0016](decisions/0016-swipe-to-delete-roster.md)) — kurzer Swipe rastet an einem roten "Entfernen"-Button ein, ein vollständiger Swipe löscht sofort. Ergänzt das bestehende "⋮"-Menü, ersetzt es nicht

### Changed
- Kein Bestätigungsdialog mehr beim Entfernen einer Übung aus dem Tages-Roster (weder per Swipe noch per Menü) — explizite Ausnahme von der sonstigen App-Konvention, da beide Wege ausschließlich Einträge ohne Trainingsdaten betreffen (s. ADR 0016)
- "⋮"-Button jetzt vertikal exakt auf Höhe des Übungstitels statt an der gesamten, unterschiedlich hohen Karte ausgerichtet
- Kontextmenü ("Übung entfernen") im selben Liquid-Glass-Look wie die Bottom-Nav (neue CSS-Klasse `.popup-glass`) statt einer deckenden Fläche

### Fixed
- Ein Zwischenstand verschachtelte den "⋮"-Button versehentlich in den Titel-Button (ungültiges HTML) — verursachte sichtbar kaputtes Layout (u. a. Listenpunkte außerhalb der Karten). Behoben, beide sind jetzt echte Geschwister-Elemente
- Navigation zur Übungs-Detailseite funktionierte durch `setPointerCapture()` (nötig für die Swipe-Geste) zeitweise nicht mehr zuverlässig per Tap/Klick, da der Browser den `click` während aktiver Pointer-Capture auf die Oberfläche statt auf den Titel-Button umleitet — behoben durch eigene Tap-Erkennung direkt über Pointer Events statt über `click` (s. ADR 0016)

## 2026-09-09 (Workout-Tab: einzelne Übung aus dem Tages-Roster entfernen)

### Added
- Neue Funktion `removeExerciseFromWorkout(entryId)` in `js/db.js` — entfernt einen einzelnen `workoutExercises`-Eintrag, ohne die Übung selbst oder andere Einträge anzutasten
- "⋮"-Button rechts in der Kopfzeile jeder Roster-Karte im Workout-Tab öffnet ein kleines Kontextmenü mit "Übung entfernen" (Bestätigungsdialog) — nur für noch unbegonnene Übungen (keine Sätze erfasst) angeboten, damit bereits erfasste Sätze nie über diesen Weg verloren gehen (dieselbe Regel wie bei Routine-Wechsel/-Entfernen und Übung/Routine löschen, s. ADR 0007)
- Test `removeExerciseFromWorkout entfernt nur den gewählten Eintrag, Übung und übrige Einträge bleiben unberührt` in `tests/db.test.js`

## 2026-09-09 (Löschen-Button auf der Übungs-Detailseite)

### Added
- Roter Glass-Button mit Mülleimer-Icon oben rechts im Übungs-Detail-Sheet — löscht die Übung nach Bestätigungsdialog (`deleteExercise()`, identische Kaskaden-Regeln wie im Übungen-Tab-Formular: Routinen-Verknüpfungen und unbegonnene Workout-Einträge entfernt, bereits erfasste Sätze bleiben erhalten). Übungs-Sheet dahinter wird direkt mit aktualisiertem Zwischenspeicher neu befüllt, Sheet schließt sich automatisch

### Changed
- Neue CSS-Klasse `.icon-btn-glass-danger` (`css/styles.css`) — rote Variante der bestehenden `.icon-btn-glass-accent`-Glasfläche (Tailwind `red-400`, dieselbe Farbe wie die bestehende `DESTRUCTIVE_LINK`-Löschen-Optik)

## 2026-09-09 (Übungs-Sheet: Zeilenabstand verringert)

### Changed
- Abstand zwischen den Übungszeilen im Übungs-Sheet von `gap-2` (8px) auf `gap-1` (4px) verringert — durch den seit dem vorigen Eintrag zweizeiligen Zeileninhalt (Name + Muskel-Untertitel) wirkte der bisherige Abstand zu großzügig

## 2026-09-09 (Übungs-Sheet-Zeilen: Muskel-Untertitel, eckiges Auswahl-Kästchen rechts, Commit-Button ohne Zähler)

### Changed
- Übungszeilen im Übungs-Sheet zeigen jetzt den primären Muskel als Untertitel unter dem Namen (`text-label text-muted uppercase`, wie beim Untertitel im Routine-Auswahl-Popup) — Übungen ohne Zuordnung bleiben ohne Untertitel
- Auswahl-Kästchen von rundem Kreis links auf eckiges Kästchen (`rounded-btn`) rechts geändert, Name-Block dadurch linksbündig als eigene Spalte
- "Hinzufügen"-Button zeigt keine Auswahl-Anzahl mehr ("Hinzufügen" statt "Hinzufügen (n)")
- Abstand des "Hinzufügen"-Buttons zur Bottom-Nav verringert (`+88px` statt `+112px` Bottom-Padding)

## 2026-09-09 (Haken-Icon im Haken-Button vergrößert)

### Changed
- Haken-Icon im Erstellen-Button des Neue-Übung-Sheets von `w-5 h-5` (20px) auf `w-6 h-6` (24px) vergrößert

## 2026-09-09 (Haken-Button: Deckkraft erhöht, Glow entfernt, Standard-Glass-Schatten, Haken leicht grün)

### Changed
- `.icon-btn-glass-accent` (`css/styles.css`) deutlich deckender (`0.72` statt `0.32` Deckkraft) statt transluzent-glasig
- Kein eigener Glow mehr — der Button nutzt jetzt exakt denselben `box-shadow` wie jeder neutrale `.icon-btn-glass`-Button, statt eines zusätzlichen, nach außen strahlenden Glow-Rings
- Haken-Icon leicht grün eingefärbt (`#E4F5C9`, Mischung aus `ink` und `accent`) statt neutralem Weiß

## 2026-09-09 (Haken-Button im Neue-Übung-Sheet: akzentgrün glimmende Glas-Optik nach Referenz-Screenshot)

### Changed
- Neue CSS-Klasse `.icon-btn-glass-accent` (`css/styles.css`) für hervorgehobene, akzentgrün glimmende Glass-Buttons — löst das dezente Tailwind-`shadow-[...]`-Glimmen vom vorigen Eintrag ab: jetzt eine transluzente grüne Glasfläche mit mehrschichtigem Glow-Ring und hellem Icon, angelehnt an einen vom Nutzer bereitgestellten Referenz-Screenshot. `:disabled` fällt auf dieselbe neutrale Glas-Optik wie alle übrigen `.icon-btn-glass`-Buttons zurück
- Farbe/Schatten dieses Buttons laufen jetzt vollständig über die eigene CSS-Klasse statt teilweise über Tailwind-Utilities — vermeidet ein Kaskaden-Wettrennen, da das Tailwind-Play-CDN-Skript in `index.html` nach `css/styles.css` lädt und seine Utility-Klassen bei gleicher Spezifität sonst immer gewonnen hätten

## 2026-09-09 (Neue-Übung-Sheet & Übungs-Detail-Sheet: Stapeln ohne Neu-Animation des darunterliegenden Sheets, Styling-Feinschliff)

### Fixed
- Öffnen/Schließen des Neue-Übung-Sheets und des Übungs-Detail-Sheets ließ das darunterliegende Übungs-Sheet sichtbar "verschwinden und neu einfliegen" — Ursache: beide riefen dafür das globale `paint()` auf, das `currentContainer.innerHTML` komplett neu aufbaut und damit auch das bereits offene Übungs-Sheet (dessen `.bottom-sheet`/`.bottom-sheet-backdrop`-Klassen bei jeder DOM-Einfügung ihre Slide-/Fade-Animation erneut abspielen) unnötig mit ersetzt
- Beide Sheets öffnen/schließen jetzt per direkter DOM-Manipulation (`insertAdjacentHTML`/`classList.add('closing')`/`.remove()`) statt über das globale `paint()` — das Übungs-Sheet darunter bleibt beim Stapeln vollständig unangetastet, keine erneute Animation mehr beim Öffnen oder Schließen

### Changed
- "Erstellen"-Aktion im Neue-Übung-Sheet ist jetzt ein Glass-Button mit Haken-Icon oben rechts in der Kopfzeile (statt eines Buttons unten im Formular) — grünes Glimmen (`shadow`) im aktivierten Zustand, gedimmt und ohne Glimmen bei fehlendem Namen
- Muskel-Chips flacher (`px-3 py-1` statt `px-4 py-2` mit erzwungener 44px-Mindesthöhe) — bewusste Ausnahme vom sonst üblichen 44px-Touch-Ziel-Standard, da hier viele Chips dicht an dicht stehen
- Platzhaltertext im Namensfeld von "z. B. Kniebeuge" zu "z. B. Latzug" geändert

## 2026-09-09 (Neue-Übung-Sheet: eigenes gestapeltes Sheet mit Muskel-Zuordnung)

### Added
- "+"-Button im Übungs-Sheet öffnet jetzt ein eigenes, darüber gestapeltes Neue-Übung-Sheet (statt eines Inline-Formulars innerhalb des Übungs-Sheets) — Schließen führt nur zum Übungs-Sheet zurück, nicht zum Workout-Tab
- Formular: Name (optisch wie das Suchfeld), Chip-Auswahl für primären Muskel (Einzelauswahl) und sekundäre Muskeln (Mehrfachauswahl) aus den acht festen Muskelgruppen — bereits primär gewählte Muskelgruppe ist im Sekundär-Raster deaktiviert. Bewusst ohne Notizen-Feld und Kategorie-Auswahl
- Neu erstellte Übung landet automatisch in der Mehrfachauswahl des Übungs-Sheets, wie zuvor beim Inline-Formular

### Changed
- `state.exerciseSheetMode` (Inline-Umschaltung Liste/Formular) entfernt — der "+"-Button ist dadurch wieder ein stabiles, nie neu gerendertes Element ohne eigenen Teil-Repaint-Wrapper

## 2026-09-09 (Suchfeld im Übungs-Sheet: träges Tippen und fehlendes Key-Repeat behoben)

### Fixed
- Suchfeld fühlte sich auf echten Geräten träge an, Gedrückthalten der Löschen-Taste löschte nur ein Zeichen statt zu wiederholen — Ursache: Jeder Tastendruck zerstörte und erzeugte das `<input>`-Element per zu breitem `innerHTML`-Repaint neu (samt Muskel-Filter-Zeile und kompletter Übungsliste), Fokus wurde danach nur manuell nachgestellt. Das unterbrach iOS' natives Key-Repeat, das denselben fokussierten DOM-Knoten voraussetzt
- Behoben durch einen engeren Teil-Repaint (`repaintExerciseSheetBodyInPlace()`), der nur noch die Liste selbst ersetzt — das Suchfeld wird beim Tippen nie mehr angefasst, Fokus/Cursor/Key-Repeat funktionieren jetzt komplett nativ ohne manuellen Workaround

## 2026-09-09 ("+"-Button im Übungs-Sheet: Safari-Kompatibilitätsfehler behoben)

### Fixed
- Der "+"-Button in der Kopfzeile saß auf echten iPhones (Safari) nicht mehr flächenbündig am rechten Rand, sondern mittiger — durch den Teil-Repaint-Wrapper `#exercise-sheet-header-action` (voriger Eintrag) war `justify-self-end` auf dem Button statt auf dem tatsächlichen Grid-Item-Wrapper gelandet. Funktionierte in Chromium zufällig trotzdem (neuere, uneinheitlich unterstützte CSS-Erweiterung), nicht aber in Safari. `justify-self-end` jetzt korrekt auf dem Wrapper selbst, spezifikationskonform und browserübergreifend zuverlässig — bei 375px Viewport-Breite verifiziert

## 2026-09-09 (Muskelgruppen-Filter: Zeilen transparent, Abstände verkleinert)

### Changed
- Zeilen-Buttons im Muskelgruppen-Filter-Popup haben keinen eigenen Hintergrund mehr (Korrektur — waren zuvor ungefragt eingefärbt worden), Zeilenabstand weiter verringert (`gap-0`)
- Abstand zwischen Suchfeld und Filter-Button verkleinert, sitzen jetzt näher beieinander

## 2026-09-09 (Muskelgruppen-Filter-Popup: Farbe, Zeilenabstand, kein Scroll mehr)

### Changed
- Popup-Hintergrund optisch an Suchfeld/Filter-Button angeglichen (`#363636`, deckend statt `bg-white/[0.08]` — Letzteres ließ die dahinterliegende Übungsliste sichtbar durchscheinen, da das Popup über scrollbarem Inhalt liegt statt auf blankem Sheet-Hintergrund). Zeilen bekommen `#464646` zur Abhebung vom Popup-Hintergrund
- Zeilenabstand im Popup verringert (`gap-0.5` statt `gap-1`) — die Einträge sind einzeilig ohne Untertitel
- `max-h`/Scroll entfernt — alle neun Einträge (8 Muskelgruppen + "Alle") passen jetzt immer vollständig ohne Scrollen

## 2026-09-09 (Übungs-Sheet: Dropdown springt nicht mehr, Filter-Button-Farbe angeglichen)

### Fixed
- Öffnen/Schließen des Muskelgruppen-Filters ließ das komplette Sheet sichtbar neu von unten hereinrutschen (beim Schließen sogar zweifach) — Backdrop und Sheet-Panel tragen ihre Einstiegs-Animation als CSS-Property, die bei jedem `innerHTML`-Neuaufbau erneut abspielte. Behoben: Nur noch zwei innere, stabile Teilbäume (`#exercise-sheet-header-action`, `#exercise-sheet-content`) werden bei Sheet-internen Interaktionen (Suche, Filter, Modus-Wechsel, Auswahl) ausgetauscht, Backdrop/Panel bleiben dabei unangetastet — nur echtes Öffnen/Schließen des gesamten Sheets löst noch die Animation aus

### Changed
- Filter-Button-Hintergrund von `bg-surface` auf `bg-white/[0.08]` geändert, passt jetzt farblich zum Suchfeld direkt darüber

## 2026-09-09 (Muskelgruppen-Filter im Übungs-Sheet)

### Added
- Filter-Button unter dem Suchfeld im Übungs-Sheet, 1:1 im Muster der bestehenden Routine-Auswahl (Dropdown-Pill mit Popup-Liste): "Alle Muskelgruppen" oder eine der acht festen Muskelgruppen wählbar
- Filtert die Übungsliste, wenn die gewählte Muskelgruppe primär *oder* sekundär an einer Übung beteiligt ist — kombiniert korrekt mit der Textsuche (beide Kriterien werden gemeinsam angewendet)

## 2026-09-09 (Übungen ↔ Muskelgruppen verknüpft: primär + sekundär)

### Added
- Dexie-Schema-Version 3: `exercises` bekommt `primaryMuscleId` (einzelner Wert, nullable) und `secondaryMuscleIds` (Array, multiEntry-Index für effizientes Filtern). Keine Verknüpfungstabelle nötig — Begründung: [ADR 0013](decisions/0013-uebung-muskel-verknuepfung.md)
- `createExercise()`/`updateExercise()` (`js/db.js`) validieren eine optionale Muskel-Zuordnung gegen die feste `MUSCLE_GROUPS`-Liste (unbekannte IDs, primär=sekundär-Überschneidung, Duplikate unter den sekundären werden abgelehnt). `updateExercise()` lässt eine bestehende Zuordnung unangetastet, wenn kein drittes Argument übergeben wird — ein reines Umbenennen setzt sie nicht versehentlich zurück
- Noch keine UI: weder das Übungen-Tab-Formular noch das Übungs-Sheet-Anlage-Formular bieten eine Muskel-Auswahl an, beide rufen die Funktionen weiterhin ohne Muskel-Argument auf. Bestehende Übungen haben keine automatische Migration, bleiben also ohne Zuordnung, bis sie bearbeitet werden

## 2026-09-09 (Neuer Entitätstyp Muskel: feste, nicht bearbeitbare Taxonomie)

### Added
- `MUSCLE_GROUPS`-Konstante in `js/db.js`: acht feste Muskelgruppen (Brust, Schultern, Rücken, Bizeps, Trizeps, Bauch, Po, Beine) als Vorbereitung für den künftigen Muskelgruppen-Filter im Übungs-Sheet. Bewusst keine Dexie-Tabelle, da vom Nutzer nicht bearbeitbar — Begründung: [ADR 0012](decisions/0012-muskelgruppen-feste-taxonomie.md). Noch ohne Verwendungsstelle, Verknüpfung mit `exercises` folgt separat

## 2026-09-09 (Übungs-Sheet: mehr Abstand zwischen Kopfzeile und Suchfeld)

### Changed
- Kopfzeilen-`pb-3` auf `pb-5` erhöht, damit das Suchfeld nicht so dicht unter den Icon-Buttons klebt

## 2026-09-09 (Suchfeld-Hintergrund im Übungs-Sheet aufgehellt)

### Changed
- Suchfeld im Übungs-Sheet nutzt jetzt `bg-white/[0.08]` statt `bg-base` — sitzt direkt auf der `bg-surface`-Sheet-Fläche (kein Kartenkontext), `bg-base` war dort dunkler statt heller als der Hintergrund. Als neue Input-Variante in design-system.md dokumentiert
- Nebenbei behoben: Tailwinds Play-CDN-JIT löst den Bare-Opacity-Modifier `bg-white/8` nicht korrekt auf (wird zu deckendem Weiß statt 8 % Deckkraft) — Arbitrary-Value-Schreibweise `bg-white/[0.08]` verwenden, sobald ein Opacity-Wert außerhalb der Tailwind-Standardskala gebraucht wird

## 2026-09-09 (Übungs-Sheet: Live-Textsuche)

### Added
- Suchfeld im Übungs-Sheet (nur im 'list'-Zustand) - filtert die Übungsliste live beim Tippen (Substring-Match, Groß-/Kleinschreibung ignoriert). Auswahl bleibt beim Suchen erhalten (arbeitet über IDs, nicht Listenpositionen), auch für gerade ausgeblendete Treffer. Eigener Leer-Zustand "Keine Übungen gefunden." getrennt vom "Noch keine Übungen angelegt"-Text
- Filter (Muskelgruppe/Equipment) sind bewusst noch nicht Teil dieses Schritts - die Datenfelder dafür existieren noch nicht, s. Diskussion in dieser Session

### Changed
- Übungsliste + heutiger Roster-Stand werden beim Öffnen des Sheets einmalig geladen und zwischengespeichert (`exerciseSheetCache`), statt bei jeder Interaktion neu aus der DB zu fragen - Suche ist ein reiner In-Memory-Filter. `renderExerciseSheet()` ist dadurch synchron geworden
- Suchfeld-Eingaben laufen über einen gezielten Teil-Repaint (`repaintExerciseSheetInPlace()`, ersetzt nur `#exercise-sheet-root`) statt über das volle `paint()` des gesamten Tabs - vermeidet sowohl unnötige Neu-Renderings des restlichen Workout-Tabs bei jedem Tastendruck als auch einen möglichen Async-Race (mehrere überlappende `paint()`-Aufrufe könnten sonst in falscher Reihenfolge fertig werden). Fokus/Cursor-Position werden danach synchron wiederhergestellt

## 2026-09-07 ("+ Übung hinzufügen" im Workout-Tab: Übungs-Sheet mit Mehrfachauswahl)

### Added
- Neues Übungs-Sheet (großes Bottom-Sheet, gleiches Muster wie der Kalender): Übungen ansehen, per Mehrfachauswahl gesammelt zum Tages-Workout hinzufügen, direkt im Sheet eine neue Übung anlegen. Erste funktionsfähige Umsetzung von "+ Übung hinzufügen" (bisher reiner Platzhalter seit ADR 0007). Details/Entscheidungen: [ADR 0011](decisions/0011-uebungs-sheet-bottom-sheet-extraktion.md)
- Tap auf eine Übung im Sheet öffnet ein zweites, darüber gestapeltes Übungs-Detail-Sheet (Kopfzeile fertig, Inhalt noch Platzhalter — Konzept dafür folgt separat)
- `addExercisesToWorkout()` in `js/db.js` — fügt mehrere Übungen gesammelt in einer Transaktion zu einem Workout hinzu (`sourceRoutineId: null`, bleiben von Routine-Wechsel/-Entfernen unberührt)
- Neues Modul `js/sheet.js`: geteilte Bottom-Sheet-Mechanik (Body-Scroll-Sperre, Bottom-Nav-z-index, Drag-to-Dismiss), jetzt gezählt statt reiner An/Aus-Flags, damit mehrere Sheets gleichzeitig offen sein können. Der bisher kalender-spezifische Code in `workout.js` nutzt dieselbe Basis, CSS-Klassen von `.calendar-sheet`/`.calendar-sheet-backdrop` auf generisch `.bottom-sheet`/`.bottom-sheet-backdrop` umbenannt

## 2026-09-07 (Kalender-Sheet: "Heute"-Icon, größerer Kopfzeilen-Abstand, Scroll-Fix)

### Changed
- "Heute"-Button-Icon von einem Fadenkreuz auf das bestehende Kalender-Icon (wie "Kalender öffnen" im Workout-Header) mit zusätzlichem gefülltem Punkt für den heutigen Tag umgestellt
- Abstand zwischen der Kopfzeile (Schließen-/Heute-Button) und dem Kalender-Inhalt vergrößert (`pb-6` auf der Kopfzeile statt keinem Abstand)

### Fixed
- Der automatische Scroll-Sprung zum aktuellen Monat beim Öffnen landete nach der größeren Sheet-Höhe (vorheriger Eintrag) nicht mehr bündig oben — es fehlte nach dem aktuellen Monat genug Folge-Inhalt, damit `scrollIntoView` bis ganz nach oben scrollen konnte, sichtbar als abgeschnittener Rest des Vormonats über der Monatsüberschrift. Betraf praktisch jedes Öffnen. Behoben durch eine Mindesthöhe (100 % der Sheet-Höhe) auf dem jeweils letzten gerenderten Monat

## 2026-09-07 (Kalender-Sheet reicht jetzt bis knapp unter die Dynamic Island)

### Changed
- Feste `height: 88vh/88dvh` des großen Kalender-Sheets durch `top: calc(env(safe-area-inset-top) + 8px)` in der `.calendar-sheet`-CSS-Klasse ersetzt — zusammen mit dem bestehenden `bottom-0` ergibt sich die Höhe automatisch aus dem tatsächlich sicher verfügbaren Platz, statt aus einem empirisch geschätzten Prozentwert. Wiederverwendbar für künftige weitere große Sheets, ohne die Berechnung zu duplizieren

## 2026-09-07 (Kalender-Sheet: Kopfzeile mit Titel und zwei Glass-Buttons statt Ziehgriff-Balken + Text-Button)

### Changed
- Grauer Ziehgriff-Balken oben im großen Kalender-Sheet entfernt, stattdessen steht dort "Kalender" als Titel — die Fläche funktioniert weiterhin als Drag-to-Dismiss-Griff, jetzt eben mit sichtbarem Text statt eines reinen Balkens
- Links davon neuer `.icon-btn-glass`-Button (✕) zum expliziten Schließen des Sheets (bisher nur per Backdrop-Klick oder Ziehgeste möglich)
- "Heute"-Textbutton rechts durch `.icon-btn-glass`-Button mit Fadenkreuz-/Ziel-Icon ersetzt — Funktion unverändert (scrollt nur zum aktuellen Monat, wählt keinen Tag, schließt das Sheet nicht)

## 2026-09-07 (h1-Position: Hauptseiten an Workout angeglichen, Unterseiten bewusst zentriert belassen)

### Fixed
- Auf den vier über die Bottom-Nav erreichbaren Hauptseiten (`exercises.js`, `routines.js`-Liste) sowie Workout und Profil soll die `<h1>` (`text-screen-title`) immer an derselben Position sitzen. Ursache der bisherigen Abweichung: `items-center` zentrierte die einzeilige Überschrift in `exercises.js`/`routines.js`-Liste vertikal gegen den höheren 44px-Button daneben, wodurch sie dort sichtbar tiefer saß als im Workout-Tab, wo der Block aus Titel + Datums-Unterzeile bereits höher als der Kalender-Button ist und deshalb bündig am oberen Rand sitzt. Diese beiden Header-Zeilen laufen jetzt auf `items-start`, wodurch der obere Rand von Überschrift und Button überall gleich sitzt wie im Workout-Tab

### Entschieden
- Auf Unterseiten (Routine-Detail, „Übung hinzufügen", Übungs-Detailseite — alle mit Zurück-Pfeil statt Bottom-Nav erreichbar) bleibt bzw. kehrt die ursprüngliche `items-center`-Zentrierung zurück: Der Zurück-Pfeil/Glass-Button soll dort optisch zentriert neben der einzeiligen Überschrift stehen, auch wenn die `<h1>` dadurch nicht exakt an derselben Y-Position wie auf den Hauptseiten sitzt. Bewusster Nutzer-Entscheid nach Vergleich beider Varianten im Browser — eine global identische h1-Position UND eine zentrierte Button-Optik sind bei einer einzeiligen Überschrift neben einem 44px-Button nicht gleichzeitig erreichbar, ohne die Blockhöhe künstlich anzugleichen (z. B. per unsichtbarer Platzhalter-Zeile) oder den Button zu verkleinern — beides wurde als nicht gewünscht verworfen

## 2026-09-07 (Automatisierte Tests für Löschkaskaden, Routine-Wechsel und Tages-Workout-Eindeutigkeit)

### Added
- Neues `tests/`-Verzeichnis mit automatisierten Tests für die heiklen Datenfunktionen in `js/db.js` (Löschkaskaden bei Übung/Routine, Routine-Wechsel inkl. manuell hinzugefügter Übungen, Eindeutigkeit von `getOrCreateWorkoutForDate`, Sortierung begonnener/unbegonnener Übungen) — bisher gab es kein automatisiertes Qualitätsnetz, jede Änderung musste manuell im Browser nachgeprüft werden
- Eigenes, rein Dev-seitiges `package.json` nur für dieses Test-Tooling (`node --test` + `fake-indexeddb`, da `db.js` sonst echtes IndexedDB im Browser braucht) — betrifft ausschließlich lokales Testen, die App selbst bleibt weiterhin ohne Build-Schritt/npm (s. ADR 0002, CLAUDE.md)
- `npm test` ausführen, bevor Änderungen an diesen Funktionen committet werden

## 2026-09-07 (Service Worker: Cache-first auf die bekannte App-Shell eingeschränkt)

### Fixed
- `sw.js` fing bisher ausnahmslos jeden GET-Request ab und cachte jede Antwort, egal woher sie kam — für die aktuelle App (nur eigene, feste Dateien + zwei CDN-Skripte) unproblematisch, aber ein Sicherheits-/Datenschutzrisiko sobald der geplante Sync zum eigenen Server (s. "Sync & Infrastruktur" in `architecture.md`) kommt: Server-Antworten mit echten Trainingsdaten wären unkontrolliert im Browser-Cache gelandet
- Cache-first läuft jetzt ausschließlich für Requests, deren URL in `APP_SHELL`/`CDN_SHELL` steht (`APP_SHELL_URLS`-Set, zur Laufzeit aus den relativen Pfaden aufgelöst) — alle anderen Requests werden vom `fetch`-Handler gar nicht mehr abgefangen und laufen unverändert direkt ans Netzwerk. Offline-Zugriff auf Trainingsdaten ist davon nicht betroffen (die liegen in IndexedDB, nicht hinter einem GET-Request)
- Zusätzlich: Bei eigenen App-Shell-Dateien werden nur noch tatsächlich erfolgreiche Antworten (`response.ok`) gecacht, keine Fehlerantworten mehr. CDN-Antworten bleiben unverändert immer opaque (wegen `mode: 'no-cors'`) und werden wie bisher trotzdem gecacht

## 2026-09-07 (Workout-Tab: veraltete paint()-Aufrufe können Tab-Wechsel nicht mehr überschreiben)

### Fixed
- Schloss man das Kalender-Sheet oder den Routine-Picker und wechselte sofort (noch während der Schließ-Animation) den Tab, überschrieb der zu diesem Zeitpunkt bereits laufende `paint()`-Aufruf von `workout.js` nach Abschluss seiner asynchronen DB-Abfragen den inzwischen von der neuen View belegten Container — im Kalender-Fall blieb dabei zusätzlich ein unsichtbarer, aber weiterhin klickfangender Backdrop (`z-index: 50`) über der gesamten App inkl. Bottom-Nav zurück, die App wirkte bis zum Neuladen eingefroren
- Neuer `renderEpoch`-Zähler in `workout.js`: `render()` und `unmount()` erhöhen ihn, `paint()` merkt sich seinen Stand beim Start und bricht vor dem `innerHTML`-Schreiben ab, falls sich der Zähler zwischenzeitlich geändert hat
- Zusätzlich: Der Schließen-Timeout des Routine-Pickers wurde bisher gar nicht gespeichert und konnte deshalb in `unmount()` nicht abgebrochen werden (anders als beim strukturell identischen Kalender-Sheet-Timeout) — jetzt analog dazu in `pendingRoutinePickerCloseTimeout` nachgehalten
- Derselbe Fehler bestand isoliert auch in der Übungs-Detailseite (`workout-exercise-detail.js`, Abschnitt 12): ein durch einen Reiter-Wechsel (Heute/Verlauf/Statistik) ausgelöster, noch laufender `paint()`-Aufruf konnte nach einem Zurück-Tap oder einem Bottom-Nav-Tab-Wechsel verspätet fertig werden und den dann bereits von der Tagesübersicht oder einer anderen View belegten Container überschreiben — analoger `renderEpoch`-Schutz plus neuer `unmount()`-Export ergänzt, den `workout.js` sowohl beim eigenen `unmount()` als auch im `onBack`-Callback aufruft

## 2026-09-07 (Kalender-Sheet: Schließen-Timeout an CSS-Animationsdauer angeglichen)

### Fixed
- `CALENDAR_SHEET_CLOSE_ANIMATION_MS` in `workout.js` stand auf 200ms, während die zugehörigen CSS-Keyframes (`calendar-sheet-slide-down`/`calendar-sheet-backdrop-fade-out`) 220ms liefen — der Sheet-DOM-Knoten wurde dadurch 20ms vor Ende der CSS-Animation entfernt, sichtbar als minimal abrupter Sprung am Ende des Schließens. Auf 220ms korrigiert, passend zum bereits vorhandenen Kommentar in `css/styles.css`, der beide Werte synchron halten soll

## 2026-09-06 (Verlauf-Datum in die Karte verschoben, Karten-Abstand unten korrigiert)

### Fixed
- Verlauf-Reiter: Datum stand als Überschrift über der Karte statt wie der Übungsname im Workout-Tab innerhalb der Karte — behoben, `CARD` sitzt jetzt auf dem gemeinsamen Wrapper aus Datum und Satz-Liste
- Sowohl Workout-Roster-Karte als auch Verlauf-Tages-Karte hatten unten deutlich mehr Leerraum als oben: `renderSetTimelineRow()` reservierte per `pb-4` immer Platz für die Verbindungslinie zum nächsten Kreis, auch bei der letzten Zeile, für die es keine gibt. Bei der letzten Zeile entfällt `pb-4` jetzt; das Hervorhebungs-Band nutzt dort `-bottom-2` statt `bottom-2`, um trotzdem exakt auf den Kreis zentriert zu bleiben
- Per `getBoundingClientRect()` verifiziert: Abstand oben/unten jetzt symmetrisch (12px/12px Workout-Roster, 16px/16px Verlauf-Karte), Kreis/Band-Zentrierung bei einer ausgewählten letzten Zeile weiterhin exakt (0px Abweichung)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Fünfzigste Iteration)

## 2026-09-06 (Verlauf-Reiter: Jahreszahl und Tages-Karten)

### Added
- Jahreszahl im Verlauf-Datum ergänzt ("Freitag, 04. September 2026" statt "Freitag, 04. September")
- Sätze pro Tag im Verlauf-Reiter mit einer grauen Karte (`bg-surface rounded-card`) hinterlegt, damit die Zugehörigkeit zu einem Workout-Tag optisch erkennbar ist — der Tages-Reiter bleibt bewusst kastenlos
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Neunundvierzigste Iteration)

## 2026-09-06 (tracking-wide-Konflikt an drei text-label-Stellen behoben)

### Fixed
- `text-label` bringt eine feste Laufweite von 0.6px mit — an drei Stellen (Stepper-Beschriftung "GEWICHT (KG)"/"REPS", "ROUTINE: `<Name>`" in `workout-exercise-detail.js`, Übungsanzahl im Routine-Picker in `workout.js`) stand zusätzlich `tracking-wide` daneben und gewann durch denselben Kaskaden-Zufall wie beim Segmented-Tab-Schriftgewicht — Laufweite dadurch unbeabsichtigt auf 0.2875px verkleinert. `tracking-wide` entfernt
- Vermuteten Größenunterschied zwischen Segmented-Tab und Bottom-Nav/Eingabefeld-Beschriftung per Pixel-Messung geprüft: kein Code-Fehler, alle drei identisch groß (13.5px Zeilenhöhe)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Achtundvierzigste Iteration)

## 2026-09-06 (Segmented-Control-Schriftgewicht korrigiert)

### Fixed
- Segmented-Control-Tabs (Übungs-Detailseite) hatten Schriftgewicht 500 statt 600 wie die Bottom-Nav — verursacht durch eine überflüssige `font-medium`-Klasse neben `text-label` (das bereits 600 mitbringt), die per Kaskaden-Zufall gewann. Entfernt, Größe/Zeilenhöhe/Laufweite waren bereits identisch
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Siebenundvierzigste Iteration)

## 2026-09-06 (Routinen-Optionen im Picker: Hintergrund und Übungsanzahl)

### Changed
- Hintergrund der Routinen-Zeilen im Auswahl-Popup (Workout-Tab) von `bg-base` auf `bg-surface` geändert — vorab live im Browser getestet, `#252525` gewählt (kaum Kontrast zum Popup-Hintergrund, bewusst)

### Added
- Übungsanzahl ("1 Übung"/"N Übungen") als zweite Zeile unter dem Routinen-Namen in jeder Options-Zeile, Schriftstil identisch zur "ROUTINE: `<Name>`"-Beschriftung auf der Übungs-Detailseite
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Sechsundvierzigste Iteration)

## 2026-09-06 ("Delete"-Button in "Löschen" umbenannt)

### Changed
- Button-Label auf der Übungs-Detailseite: "Delete" heißt jetzt "Löschen" — reine Textänderung
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Fünfundvierzigste Iteration)

## 2026-09-06 ("Update"-Button in "Ändern" umbenannt)

### Changed
- Button-Label auf der Übungs-Detailseite: "Update" (bei ausgewähltem Satz) heißt jetzt "Ändern" — reine Textänderung, "Speichern" (neuer Satz) unverändert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Vierundvierzigste Iteration)

## 2026-09-06 (Routine-Auswahl auf rounded-btn, rounded-btn-Radius auf 4px verkleinert)

### Changed
- Routine-Auswahl-Button im Workout-Tab von `rounded-full` auf `rounded-btn` umgestellt
- `rounded-btn`-Token (`index.html`, `tailwind.config`) von 13px auf 4px verkleinert — wirkt automatisch überall (Buttons, Inputs, kompakte Listenzeilen, Stepper-Eingabefeld)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Dreiundvierzigste Iteration)

## 2026-09-06 (bg-surface aufgehellt)

### Changed
- `bg-surface` von `#1E1E1E` auf `#252525` geändert (`index.html`, `tailwind.config`) — wirkt automatisch überall (Karten, Formulare, Listenzeilen)
- Die beiden `rgba(30,30,30,0.55)`-Stellen in `css/styles.css` (`#bottom-nav`, `.icon-btn-glass`), die als "halbtransparente Variante von bg-surface" außerhalb des Tokens dupliziert waren, auf `rgba(37,37,37,0.55)` nachgezogen, damit der Glass-Effekt weiterhin zur neuen Oberflächenfarbe passt
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Zweiundvierzigste Iteration)

## 2026-09-06 (Zurück-Übergang auf reinen Fade reduziert)

### Changed
- `view-back-out` (View Transition beim Zurück-Navigieren, z. B. Zurück-Pfeil auf der Übungs-Detailseite) hatte zusätzlich zum Fade ein `translateY(0→16px)`-Slide nach unten — eine zweite, gezielt zum Zurück-Pfeil ausgewertete Bildschirmaufnahme (12 native Frames) zeigte, dass der reale Übergang ein reiner Fade ohne jede Bewegung ist. Slide entfernt
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Einundvierzigste Iteration)

## 2026-09-06 (Doppel-Grün-Zeitraum beim Nav-Wechsel halbiert)

### Changed
- Nutzer-Feedback: gleichzeitiges volles Grün beider Tabs wirkte störend. Zweite, frame-genaue Auswertung derselben Bildschirmaufnahme (11 native Frames statt Kontaktbogen) bestätigte: Real gibt es keinen Moment mit zwei vollständig grünen Tabs, nur einen kurzen (~33ms), an die Glasform gekoppelten Wisch
- Umschaltpunkt für die Icon-Farbe von "Animationsende" auf "Hälfte der Laufzeit" vorgezogen — halbiert den wahrgenommenen Doppel-Grün-Zeitraum auf ca. 85ms
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Vierzigste Iteration)

## 2026-09-06 (Nav-Indikator anhand einer echten Bildschirmaufnahme verfeinert)

### Changed
- Übergangsdauer des Nav-Indikators von 420ms auf 170ms reduziert — anhand einer per `ffmpeg` frame-genau ausgewerteten Bildschirmaufnahme einer Referenz-App gemessen (reale Animation dauert dort nur ca. 100-130ms)
- Icon-Farbe des alten Tabs bleibt jetzt bis zum Ende der Indikator-Animation erhalten (`animation.finished`-Callback), statt sofort beim Klick zu wechseln — während des gesamten Übergangs sind beide Tabs grün, wie in der Aufnahme zu sehen
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Neununddreißigste Iteration)

## 2026-09-06 (Liquid-Glass-Animationen: Nav-Indikator, View-Transitions, Press-Feedback)

### Added
- Gleitender, morphender Indikator hinter dem aktiven Bottom-Nav-Tab (`#nav-indicator`) statt statischer Hintergrundfarbe auf dem Button selbst — Position/Breite per `getBoundingClientRect()` gemessen, Übergang als dreistufige `Element.animate()`-Sequenz (kurz strecken, dann auf Zielbreite zurückschnappen)
- View Transitions (`document.startViewTransition()`, Safari 18.2+) beim Öffnen/Schließen einer Navigationsebene: Übungs-Detailseite, Formulare in `exercises.js`/`routines.js`/`profile.js` — Skalierung+Fade beim Reingehen, Slide-nach-unten+Fade beim Zurückgehen
- Glas-Press-Feedback: `.icon-btn-glass` und der Nav-Indikator reduzieren beim Antippen kurz ihre Blur-Intensität
- `@media (prefers-reduced-motion: reduce)` deaktiviert alle neuen Animationen, zusätzlich in JS geprüft, bevor eine Animation überhaupt startet

### Changed
- Vor der Umsetzung geprüft, ob ein extern vorgeschlagener Ansatz (reiner `translateX`-Indikator) tatsächlich am besten geeignet ist — Mechanismus bestätigt, Choreografie auf ein "Morphen" statt reiner Bewegung verfeinert (s. Web-Recherche zu Apples Liquid-Glass-HIG)
- Details: [design-system.md](archiv/design-system-verlauf.md#bewegung-liquid-glass-animationen) (Achtunddreißigste Iteration)

## 2026-09-06 (Kartenradius verkleinert: eckigeres Design)

### Changed
- `rounded-card` von 18px auf 4px verkleinert (`index.html`, `tailwind.config`) — Karten wirken jetzt als Rechtecke mit leicht abgerundeten Ecken statt stark gerundet. Vorab im Browser getestet (temporäres CSS-Override, ohne Datei-Änderung), erst nach Bestätigung übernommen
- Da `rounded-card` ein zentrales Token ist, wirkt die Änderung automatisch überall (Formulare, Übungs-Roster-Karten) — keine View musste einzeln angepasst werden
- `rounded-btn`/`rounded-full` unverändert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Siebenunddreißigste Iteration)

## 2026-09-06 (Alle übrigen Komponenten-Muster zentralisiert)

### Changed (Fälle #3–#8 aus der Design-System-Zentralisierung)
- Neue Klassen-Konstanten in `js/utils.js`: `BTN_SECONDARY`, `DESTRUCTIVE_LINK`, `CARD`, `LIST_ROW`, `TEXTLINK_ACTION` — ersetzen von Hand kopierte Klassen-Ketten in `exercises.js`, `profile.js`, `routines.js`, `workout.js`, `workout-exercise-detail.js`
- `.icon-btn-glass` (CSS) enthält jetzt Größe/Form (`44×44px`, `border-radius: 9999px`, zentriertes Flex-Layout) direkt, statt sie an beiden Verwendungsstellen als Tailwind-Utilities zu duplizieren
- Reine Refaktorierung ohne sichtbare Änderung, an allen betroffenen Bildschirmen per Screenshot verifiziert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Sechsunddreißigste Iteration)

## 2026-09-06 (Input als zentrale Klassen-Konstante)

### Changed (Fall #2 aus der Design-System-Zentralisierung)
- Input-Styling (`rounded-btn px-3 py-3 text-ink min-h-[44px]`) war an 5 Stellen in `exercises.js`, `profile.js`, `routines.js` von Hand kopiert — jetzt als `INPUT`-Konstante in `js/utils.js`. Hintergrundfarbe (`bg-base`/`bg-surface`) bleibt bewusst pro Stelle gesetzt, da kontextabhängig
- Reine Refaktorierung ohne sichtbare Änderung, per DOM-Vergleich verifiziert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Fünfunddreißigste Iteration)

## 2026-09-06 (Primärer Button als zentrale Klassen-Konstante)

### Changed (Fall #1 aus der Design-System-Zentralisierung)
- Primärer Button (`bg-accent text-base font-semibold rounded-btn`) war an 8 Stellen in `exercises.js`, `profile.js`, `routines.js` von Hand kopiert — jetzt als `BTN_PRIMARY`-Konstante in `js/utils.js`, von allen drei Views importiert und interpoliert
- Reine Refaktorierung ohne sichtbare Änderung, per DOM-Vergleich verifiziert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Vierunddreißigste Iteration)

## 2026-09-06 (Design-System-Audit: drei doku-interne Widersprüche behoben)

### Fixed (reine Doku-Korrektur, kein Code geändert)
- "Keine Trennlinien"-Passage behauptete fälschlich, `bg-red-600` sei noch aktuell im Einsatz für destruktive Aktionen — ist seit der Siebenundzwanzigsten Iteration nicht mehr der Fall, korrigiert
- "Accent-Grün ausschließlich für Auswahl-/Selektions-Zustände" (Achtzehnte Iteration) stand im Widerspruch zum neuen "Textlink (Aktion)"-Muster (Achtundzwanzigste Iteration) — historische Aussage entsprechend markiert, Farbtabelle ergänzt
- `bg-raised` als "Aktiver Tab-Hintergrund" war seit dem Glass-Effekt für die Bottom-Nav nicht mehr korrekt (transparente Variante dort) — auf den weiterhin zutreffenden Kontext (Segmented Control) präzisiert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Dreiunddreißigste Iteration)

## 2026-09-06 (Design-System-Audit: Glass-Look als Navigations-Standard dokumentiert)

### Fixed (reine Doku-Korrektur, kein Code geändert)
- "Bewusst nur die Bottom-Nav, sonst nichts" widersprach der später eingeführten "Icon-Button (Glass)"-Komponente (Zurück-Pfeil, Kalender-Icon nutzen denselben Blur-Effekt) — beide Aussagen standen unverändert nebeneinander im Dokument
- Umformuliert: Glass-Look ist der Standard-Stil für Navigations-Buttons (Bottom-Nav + Navigations-Icon-Buttons), nicht auf die Bottom-Nav beschränkt
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Zweiunddreißigste Iteration)

## 2026-09-06 (Satz-Anzahl aus der Workout-Tab-Roster-Zeile entfernt)

### Removed
- Übungs-Karten im Workout-Tab zeigen nicht mehr die Satz-Anzahl (z. B. "2 Sätze") rechts neben dem Titel — die Anzahl ist an der Satz-Timeline darunter ohnehin ablesbar
- Dabei behoben: fehlerhafte Pluralbildung ("Satze" statt "Sätze" bei mehr als einem Satz)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Einunddreißigste Iteration)

## 2026-09-06 (Design-System-Audit: veraltetes "SÄTZE"-Beispiel entfernt)

### Fixed (Fall D aus dem Design-System-Audit — reine Doku-Korrektur, kein Code geändert)
- "SÄTZE" stand an zwei Stellen als Beispiel für eine großgeschriebene `text-label`-Sektionsüberschrift, kam laut Git-Historie aber nie in einer JS-Datei vor — anders als "ÜBUNGEN", das tatsächlich existiert (Routine-Editor). Beide Stellen korrigiert

## 2026-09-06 (Fälle C3 und C4 aus dem Design-System-Audit zurückgestellt)

### Notiz (keine Änderung)
- Der "✕"-Entfernen-Button in der Routine-Übungen-Zeile passt zu keinem dokumentierten Button-Muster — Entscheidung bewusst zurückgestellt, da der Routine-Editor als Workflow noch nicht fertiggestellt ist
- Das Umbenennen-Formular im Routine-Editor nutzt keinen Karten-Rahmen, obwohl das Anlegen einer neuen Routine denselben Vorgang als volles Karten-Formular zeigt — ebenfalls zurückgestellt, da sowohl der Routine-Editor- als auch der Übungen-Workflow noch nicht fertiggestellt sind
- Beide als offene Punkte festgehalten: [design-system.md](archiv/design-system-verlauf.md#offene-punkte-aus-dem-design-system-audit)

## 2026-09-06 ("+"-Zeichen aus Textlink-Aktionen entfernt)

### Changed
- "Übung hinzufügen" (Workout-Tab und Routine-Editor) zeigt kein "+" mehr vor dem Label — die Akzentfarbe des Textlink (Aktion)-Musters macht die Klickbarkeit bereits deutlich
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Dreißigste Iteration)

## 2026-09-06 ("Übung hinzufügen" im Workout-Tab: Platzhalter-Stil abgeschafft)

### Changed (Anschlussentscheidung zu Fall C2)
- "Übung hinzufügen" im Workout-Tab war grau/gedimmt/`disabled`, weil die Funktion dahinter noch nicht existiert — auf Nutzer-Entscheidung vereinheitlicht mit dem neuen Textlink (Aktion)-Muster (`text-accent text-body font-medium`), da eine Aktion keinen eigenen Stil bekommen soll, nur weil sie noch nicht gebaut ist
- Eigener Kreis-Outline-"+"-Indikator entfernt zugunsten eines einfachen "+" als Text, `disabled`-Attribut entfernt — der Button hat weiterhin keinen Klick-Handler (Funktion folgt separat), sieht jetzt aber wie eine aktive Aktion aus
- "Dezenter Icon-Link (Platzhalter)"-Muster in design-system.md als nicht mehr verwendet markiert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Neunundzwanzigste Iteration)

## 2026-09-06 (Design-System-Audit: Textlink-Aktionen vereinheitlicht)

### Changed (Fall C2 aus dem Design-System-Audit)
- "+ Übung hinzufügen" (Routine-Editor), "Heute" (großer Kalender) und "Alle Routinen anzeigen" (Routine-Picker) nutzten denselben Grundgedanken (akzentfarbener Textlink für eine echte Aktion), aber jeweils leicht andere Klassen — auf `text-accent text-body font-medium` vereinheitlicht
- Neues Muster "Textlink (Aktion)" in design-system.md dokumentiert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Achtundzwanzigste Iteration)

## 2026-09-06 (Design-System-Audit: Ausnahme von der "Keine Trennlinien"-Regel ergänzt)

### Fixed (Fall C1 aus dem Design-System-Audit — reine Doku-Korrektur, kein Code geändert)
- Die generelle Regel "Keine Trennlinien" (design-system.md:19) galt seit der Achten Iteration nicht mehr uneingeschränkt: Der "Heute"-Tag im großen Kalender nutzt bewusst einen umrandeten statt gefüllten Kreis (`border-2 border-accent`) — bereits dort begründet, aber in der allgemeinen Regel nicht als Ausnahme erwähnt
- Regel um einen Verweis auf diese eine bewusste Ausnahme ergänzt

## 2026-09-06 (Design-System-Audit: "Chip"-Muster als nicht mehr verwendet markiert)

### Fixed (Fall B aus dem Design-System-Audit — reine Doku-Korrektur, kein Code geändert)
- "Chip (Auswahl)" war in der Doku an vier Stellen als aktives Muster beschrieben (Farbtabelle, Radien-Tabelle, Komponenten-Muster, eine Iteration), existiert im Code aber nirgends mehr
- Ursache geklärt: Die "Exercise-Chips" gehörten zur Übungsauswahl im alten, session-basierten Trainings-Flow und wurden mit Commit `6031f58` (Umbau auf das heutige Tages-Modell, [ADR 0007](decisions/0007-workout-tab-tagesbasiertes-modell.md)) ersatzlos entfernt — die Doku wurde dabei nicht nachgezogen
- Alle vier Stellen jetzt korrigiert bzw. als "aktuell nicht verwendet" markiert (analog zu `rounded-badge`/`text-kpi`), Musterdefinition bleibt für eine mögliche spätere Wiederverwendung erhalten

## 2026-09-06 (Design-System-Audit: Radien-Tabelle vervollständigt)

### Fixed (Fall A2 aus dem Design-System-Audit — reine Doku-Korrektur, kein Code geändert)
- `rounded-lg` (Tageszahl im kleinen Wochenstreifen) fehlte in der Radien-Tabelle der Doku und wirkte dadurch wie ein nicht dokumentierter Streuwert. Tatsächlich bewusste, bereits in der Achten Iteration begründete Entscheidung: Wochenstreifen zeigt den hervorgehobenen Tag eckig, der große Kalender kreisförmig — beide Ansichten sollen sich hier bewusst unterscheiden
- Radien-Tabelle um `rounded-lg` ergänzt, mit Verweis auf die Achte Iteration

## 2026-09-06 (Design-System-Bereinigung: Primärer Button vereinheitlicht)

### Changed (Fall A1 aus dem Design-System-Audit)
- Primärer Button (`bg-accent`) war je nach View unterschiedlich fett (`font-bold` in profile.js, `font-semibold` in exercises.js/routines.js) — auf `font-semibold` (600) vereinheitlicht, passend zum bereits an anderer Stelle dominanten Gewicht (`text-card-title`). h1-Überschriften (`text-screen-title`) bleiben bewusst bei `font-bold`
- Destruktiver "Profil entfernen"-Button (`bg-red-600`) auf den Primären Button umgestellt — greift den seit der Siebzehnten Iteration vorgemerkten, aber nie entschiedenen Gesprächspunkt zur Buttons-Neugestaltung auf. Löschen bleibt weiterhin über `confirm()` abgesichert, nur ohne zusätzliche rote Warnfarbe
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Siebenundzwanzigste Iteration)

## 2026-09-06 (Gewicht-/Reps-Boxen verbreitert)

### Fixed (dreistellige Reps überfüllten ihre feste Box, Abstand zur Einheit dadurch uneinheitlich)
- Nutzer-Beobachtung: Abstand zwischen Zahl und Einheit wirkte in manchen Zeilen ungleichmäßig
- Ursache: Die feste Reps-Box (`w-6` = 24px) war zu schmal für dreistellige Werte wie "999" (natürliche Breite ca. 26.3px) — die Zahl überfüllte die Box, wodurch der feste 4px-Abstand auf ca. 1.7px zusammenschrumpfte
- Behoben, indem beide Boxen komfortabel breiter gemacht wurden, als realistische Extremwerte je brauchen (`w-12`→`w-16` für Gewicht, `w-6`→`w-8` für Reps), statt die genaue Overflow-Mechanik von `text-align: right` bei überfüllten Boxen abschließend zu klären
- Mit `getBoundingClientRect()` erneut verifiziert: Abstand exakt 4px in jeder Zeile (Gewicht und Reps, Werte "5"/"3" bis "999.5"/"999"), in Roster-Zeile, Tages-Reiter und Verlauf-Reiter gleichermaßen
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Sechsundzwanzigste Iteration)

## 2026-09-05 (Reps-Spalte bündig, verfeinert)

### Fixed (Gewicht/Reps-Spalten nicht mehr verschoben bei unterschiedlicher Ziffernzahl)
- Reps-Spalte verschob sich je nach Länge des Gewichtswerts (z. B. "5 kg" vs. "999.5 kg") — Ursache: Der Gewichts-Span hatte keine feste Breite, nur der Abstand danach war konstant
- Erster Fix: gemeinsame Funktion `renderSetValues()` (`js/utils.js`) gab dem gesamten Gewichts-Textblock eine feste Breite

### Changed (Zahlen rechtsbündig, Einheiten grau)
- Auf Nutzer-Wunsch verfeinert: Zahl steckt jetzt in einer eigenen rechtsbündigen, fest breiten Box, die Einheit (`kg`/`Reps`) folgt direkt danach in `text-muted` — Zahl dadurch optisch leichter erfassbar, Einheiten landen automatisch an derselben Kante über alle Zeilen hinweg
- Mit stark unterschiedlichen Testwerten (5 / 62.5 / 999.5 kg, 3 / 12 / 999 Reps) verifiziert: sowohl Zahlen als auch Einheiten exakt bündig, in Roster-Zeile und Übungs-Detailseite gleichermaßen
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Vierundzwanzigste/Fünfundzwanzigste Iteration)

## 2026-09-05 (Auswahl-Hervorhebung final, Teil 4)

### Fixed (Band wieder dicker, ohne die Zentrierung zu verlieren)
- Die letzte Korrektur hatte die Zentrierung repariert, dabei aber unbeabsichtigt auch die Dicke des Hervorhebungs-Bands wieder auf die reine 24px-Kreishöhe reduziert
- Band ist jetzt wieder deutlich dicker (40px statt 24px, 8px symmetrisch oben und unten) — da Kreis und Inhalts-Box jetzt strukturell denselben Mittelpunkt haben, bleibt die Zentrierung dabei erhalten (0px Abweichung verifiziert)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Dreiundzwanzigste Iteration)

## 2026-09-04 (Auswahl-Hervorhebung final, Teil 3)

### Fixed (Kreis, Band und Text exakt zueinander zentriert)
- Kreis (24px), Hervorhebungs-Band und Text waren weiterhin leicht (unter 2px) zueinander versetzt — Ursache: Kreis und Textzeile hatten unterschiedliche Höhen, beide aber oben bündig ausgerichtet
- Inhalts-Bereich steckt jetzt strukturell in einer ebenfalls exakt 24px hohen Box (statt einem beliebigen Höhen-Zuschlag zu folgen) — Kreis, Band und Text liegen dadurch exakt (0px Abweichung, mit `getBoundingClientRect()` verifiziert) auf derselben Mittelachse
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Zweiundzwanzigste Iteration)

## 2026-09-04 (Auswahl-Hervorhebung final, Teil 2)

### Fixed (Band dicker, kein zusätzlicher grauer Kreis mehr)
- Hervorhebungs-Band saß zu knapp am Text, jetzt mit 8px zusätzlichem Raum oben und unten
- Nummern-Kreis bleibt bei Auswahl unverändert (kein zusätzlicher `bg-raised`-Fond mehr) — Auswahl wird ausschließlich über das Band angezeigt
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Einundzwanzigste Iteration)

## 2026-09-04 (Auswahl-Hervorhebung final)

### Fixed (Zeilen-Sprung beim Auswählen behoben, Hervorhebung bildschirmbreit)
- Satz-Zeilen "sprangen" beim Auswählen — der Auswahl-Pill hatte eigenes Padding, das nur im ausgewählten Zustand existierte und dadurch die Zeilenhöhe veränderte
- Auswahl-Hervorhebung ist jetzt ein randloses, bildschirmbreites, eckiges Band hinter Kreis und Text (wie in der Referenz-App) statt eines schmalen Pills um den Text — umgesetzt als eigenes `position: absolute`-Element (`highlighted`-Parameter in `renderSetTimelineRow()`), dadurch komplett ohne Einfluss auf die Zeilenhöhe
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Zwanzigste Iteration)

## 2026-09-04 (noch mehr Feinschliff)

### Fixed (Tap-Animation entfernt, Auswahl-Hervorhebung zentriert)
- Satz-Zeilen (Tages-Reiter der Übungs-Detailseite) haben keine Tap-Animation mehr — wirkte beim Auswählen zusammen mit der grauen Hervorhebung störend
- Graue Auswahl-Hervorhebung saß nicht mittig zur Schrift, da sie die ganze Zeile inkl. des unteren Platzes für die Verbindungslinie mit eingefärbt hat. Sitzt jetzt auf einem eng um den Text gelegten Pill statt auf der ganzen Zeile — 0px Abweichung zur Kreis-Mitte verifiziert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Neunzehnte Iteration)

## 2026-09-04 (Referenz-App-Abgleich, Feinschliff)

### Changed (Bestätigungsdialog entfernt, graue Auswahl, keine Kästen mehr)
- Satz-Löschen läuft jetzt ohne Bestätigungsdialog (auf Nutzer-Wunsch, Ausnahme von der sonstigen Löschen-Konvention, s. CLAUDE.md)
- Ausgewählte Satz-Zeile auf der Übungs-Detailseite jetzt grau (`bg-raised`) statt grün (`ring-accent`) hinterlegt
- Satz-Liste und Eingabebereich (Stepper/Buttons/Routine-Label) sitzen jetzt direkt auf dem Seiten-Hintergrund statt in einer `bg-surface`-Box — näher an der Referenz-App. Gilt für Tages- und Verlauf-Reiter; die Roster-Karten im Workout-Tab bleiben unverändert eigene Karten
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Achtzehnte Iteration), [ADR 0010](decisions/0010-uebungs-detailseite.md)

## 2026-09-04 (Referenz-App-Abgleich)

### Changed (Design-System-Anpassungen nach Referenz-Screenshots)
- Update/Delete-Buttons auf der Übungs-Detailseite auf neutralen Sekundär-Button-Stil (`bg-raised text-ink`) umgestellt statt Accent-Grün/Rot — erster echter Anwendungsfall für das bisher ungenutzte Sekundär-Button-Muster. Eine mögliche spätere Neugestaltung der übrigen App-Buttons wurde nur vorgemerkt, nicht entschieden
- Neuer kreisförmiger "Glass"-Icon-Button-Stil (Liquid-Glass wie die Bottom-Nav) für Zurück-Pfeil und Kalender-Icon
- Gewicht-/Reps-Stepper: Label jetzt über statt neben der Eingabezeile, beide Stepper nebeneinander
- Neue gemeinsame Komponente `renderSetTimelineRow()` (`js/utils.js`): nummerierte Satz-Kreise mit Verbindungslinie, jetzt einheitlich in Roster-Zeile, Tages- und Verlauf-Reiter der Übungs-Detailseite verwendet — löst dabei auch die erst kurz zuvor eingeführte kompakte " · "-Zusammenfassung in der Roster-Zeile wieder ab (volle Liste stattdessen)
- Satz-Notation vereinheitlicht: "35 kg" / "10 Reps" (getrennt) statt "35 kg × 10"
- Bewusst nicht übernommen (neue Funktionen, außerhalb des Scopes dieser reinen Design-Anpassung): Kamera-Icon, RPE, Einheiten-Umschalter, Stift-/Timer-Icon, Routine-Ziel-Anzeige, PR-Badge, zusätzlicher Routinen-Link, neuer Kopfbereich
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Siebzehnte Iteration)

## 2026-09-04 (spät, nach Abschnitt 12)

### Changed ("Reps" statt "Wdh.", Satz-Daten in der Roster-Zeile)
- Stepper-Label auf der Übungs-Detailseite von "Wdh." auf "Reps" geändert
- Roster-Zeile im Workout-Tab zeigt jetzt die tatsächlichen Satz-Werte (z. B. "50 kg × 10") unter dem Titel, nicht mehr nur die Anzahl
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Sechzehnte Iteration)

## 2026-09-04 (Nacht, Abschnitt 12)

### Added (Übungs-Detailseite)
- Tap auf eine Übung im Workout-Tab öffnet jetzt eine eigene Unterseite (`js/views/workout-exercise-detail.js`) statt wie zuvor inline zu expandieren — Zurück-Pfeil, Übungstitel, Segmented Control mit drei Reitern (aktueller Tag/Verlauf/Statistik)
- Reiter "aktueller Tag": Gewicht/Wiederholungen per Minus-/Plus-Stepper (1-kg- bzw. 1er-Schritte) oder direkter Eingabe, Vorbelegung mit dem zuletzt erfassten Wert dieser Übung. Tap auf einen bestehenden Satz lädt ihn zur Bearbeitung ("Update"-Button, "Delete" aktiv); ohne Auswahl "Speichern", "Delete" deaktiviert. Anzahl leerer Platzhalter-Zeilen kommt aus einer eigenen Konstante (`DEFAULT_SET_COUNT = 3`) statt fest verankert zu sein. Routinen-Herkunft wird als "ROUTINE: `<Name>`" angezeigt
- Reiter "Verlauf": frühere Workout-Tage dieser Übung, gruppiert nach Datum, neueste zuerst, rein informativ
- Reiter "Statistik": Platzhalter ohne Funktion
- `updateSet()` in `db.js` wieder eingeführt (war mit ADR 0007 als Konsequenz des Verlauf-Wegfalls entfernt worden) — jetzt über den "Update"-Button möglich
- Neue Abfrage `getExerciseSetHistory()` in `db.js` für den Verlauf-Reiter
- Satz-Löschen verlangt jetzt einen Bestätigungsdialog (vorher nicht, kleine Lücke gegenüber der sonst schon geltenden Projekt-Konvention)
- Details und Architektur-Entscheidung: [ADR 0010](decisions/0010-uebungs-detailseite.md), [design-system.md](archiv/design-system-verlauf.md#navigation) (Fünfzehnte Iteration)

## 2026-09-04 (kurz danach)

### Fixed (Routine-Picker: Leerstand-Text ausgerichtet)
- "Noch keine Routinen vorhanden." hatte kein horizontales Padding, "Alle Routinen anzeigen" darunter dagegen `px-3` — Text begann 12px weiter links. Beide beginnen jetzt auf derselben Linie
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Vierzehnte Iteration)

## 2026-09-04 (noch später)

### Changed (Heutiger Tag im großen Kalender immer nur umrandet)
- Der heutige Tag zeigt jetzt in jedem Fall nur den ungefüllten Kreis (Rand) — auch wenn er zugleich ausgewählt ist oder bereits Sätze dokumentiert sind. Vorher hatten Auswahl/Dokumentation Vorrang, jetzt "heute" unbedingten Vorrang vor beidem
- Betrifft nur den großen Kalender, die kleine Kalenderzeile bleibt unverändert
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Dreizehnte Iteration)

## 2026-09-04 (nach Mitternacht)

### Changed ("Heute"-Button, Bottom-Nav bei offenem Kalender-Sheet)
- "Heute"-Button im Kalender-Sheet scrollt jetzt nur noch zum aktuellen Monat, statt zusätzlich den Tag auszuwählen und das Sheet zu schließen (mit sanfter Scroll-Animation statt hartem Sprung)
- Bottom-Nav bleibt sichtbar und bedienbar, während das Sheet offen ist, statt komplett vom Backdrop verdeckt zu werden (gezielter, nur während des Sheet-Lebenszyklus gesetzter z-index) — Kalender bekommt dafür zusätzlichen unteren Freiraum (denselben Wert, den die Nav app-weit schon reserviert)
- Neuer optionaler `unmount()`-View-Hook (`workout.js`, aufgerufen von `app.js`s `showView()`): notwendig, weil jetzt auch bei offenem Kalender-Sheet der Tab gewechselt werden kann — ohne den Hook blieben Body-Scroll-Sperre und Nav-z-index sonst hängen, und ein ausstehender Schließen-Timeout hätte nachträglich eine andere View überschrieben
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Zwölfte Iteration), [architecture.md](architecture.md#view-pattern)

## 2026-09-04 (spät Nacht)

### Fixed (Kalender-Sheet: doppeltes Safe-Area-Padding zurückgenommen)
- Der Body-Lock-Fix hat den unteren grauen Balken korrekt behoben, aber ein neues Problem sichtbar gemacht: großer Leerraum zwischen oberer Sheet-Kante und Kopfzeile
- Ursache: `padding-top: max(8px, env(safe-area-inset-top))` zählte die Dynamic-Island-Aussparung doppelt — das Sheet startete ja bereits unterhalb der Insel, das zusätzliche Padding schob die Kopfzeile um eine weitere Insel-Höhe nach unten
- Zurückgesetzt auf festes `pt-3` (12px) statt der `env()`-Berechnung
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Elfte Iteration)

## 2026-09-04 (Nacht)

### Fixed (Kalender-Sheet: eigentliche Ursache des Safe-Area-Bugs gefunden)
- Der vorherige Fix (dvh + Safe-Area-Padding) hat das Problem auf dem echten Gerät nicht behoben — zusätzlich wurde jetzt auch ein Scroll-Versatz beim Öffnen sichtbar (August lugte über September hervor), der sich erstmals auch in der Test-Umgebung reproduzieren ließ
- Eigentliche Ursache: `lockBodyScroll()` setzte `document.body` auf `position: fixed` — das beeinflusste auf WebKit nachweislich die Positionierung/Größe des ebenfalls `position: fixed`-Sheets (zu weit unten, Bottom-Kante nicht exakt an `bottom: 0`, dadurch auch die Scroll-zu-Zielmonat-Berechnung beim Öffnen daneben)
- body-Lock umgestellt auf `overflow: hidden` + gezielten `touchmove`-Blocker (lässt `#calendar-sheet-months` explizit durch) — body verlässt dadurch nie den normalen Fluss, kein `scrollY`-Merken/Wiederherstellen mehr nötig
- In der Test-Umgebung verifiziert: Sheet sitzt exakt an `bottom: 0`, Scroll-Ausrichtung zum Zielmonat 0px daneben (vorher nicht reproduzierbar, jetzt tatsächlich gemessen und bestätigt)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Zehnte Iteration)

## 2026-09-04 (Abend)

### Fixed (Kalender-Sheet: Safe-Area auf echtem Gerät)
- Sheet-Header lag teilweise hinter der Dynamic Island, am unteren Rand blitzte die Bottom-Nav durch — auf echtem iPhone gemeldet, in der (Chromium-basierten) Test-Umgebung mangels Notch-Simulation nicht reproduzierbar
- `height: 88vh` um `height: 88dvh` ergänzt (vh bleibt Fallback) — `dvh` ist für genau diese Art von iOS-Safari-Viewport-Unschärfe gedacht, möglicherweise verstärkt durch den `position: fixed`-Body-Lock aus der vorherigen Änderung
- Sheet-Header bekommt explizites `padding-top: max(8px, env(safe-area-inset-top))`, statt sich auf die 88%-Höhen-Berechnung zur Notch-Freihaltung zu verlassen
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation) (Neunte Iteration)

## 2026-09-04 (Nachmittag)

### Fixed / Changed (Kalender-Sheet-Feinschliff nach echtem Test)
- Grüner Kreis statt kleinem Punkt für Tage mit dokumentierten Sätzen im großen Kalender — der Punkt war optisch nicht auffällig genug. "Heute" bekommt einen ungefüllten Kreis (nur Rand), Auswahl/dokumentierte Tage haben bei Überlapp Vorrang vor der Heute-Markierung
- Ruckeln beim ersten Hochscrollen behoben: Lazy-Nachladen weiterer Monate beim Scrollen (ADR 0008) durch vollständiges Vorab-Rendern des gesamten Zeitraums ersetzt (ADR 0009) — Ursache war eine asynchrone DB-Abfrage pro nachgeladenem Monat mitten in der Scroll-Geste
- Hintergrund-Scrollen des Workout-Tabs während offenem Sheet gesperrt (iOS-sicherer `position: fixed`-Lock) — behebt auch das gemeldete Problem, dass sich nach einmaligem Workout-Tab-Scroll nur noch der Tab statt des Kalenders scrollen ließ (gleiche Ursache: Touch-Bleed-Through durch den weiterhin scrollbaren Body hinter dem Fixed-Overlay)
- Drag-to-Dismiss am Ziehgriff ergänzt (nach unten wegziehen schließt das Sheet, mit Rückspring unterhalb eines Schwellenwerts)
- "Heute"-Button oben rechts im Sheet-Header ergänzt — springt direkt zum aktuellen Tag
- Backdrop fadet jetzt weich ein/aus (220ms, synchron zur Sheet-Animation) statt hart zu erscheinen/verschwinden
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation), [ADR 0009](decisions/0009-grosser-kalender-vollstaendiges-rendern.md)

## 2026-09-04

### Added (Großer Kalender im Workout-Tab, Abschnitt 11)
- Kalender-Icon-Button im Workout-Tab öffnet jetzt ein großes Bottom-Sheet (88vh, `rounded-sheet`) mit einem vertikal scrollenden, monatsweisen Kalender — ersetzt den bisherigen nativen `<input type="date">`-Zwischenstand vollständig
- Erlaubter Zeitraum: fest ab Januar 2026, bis einen Monat über den aktuellen Kalendermonat hinaus (dynamisch berechnet). Navigation ausschließlich per Scrollen, keine Pfeil-Buttons
- Monate werden nicht alle auf einmal gerendert: beim Öffnen nur Zielmonat ±1, weitere Monate werden erst beim Erreichen des Scroll-Rands nachgeladen (direkte DOM-Manipulation statt vollem Re-Paint, um die Scroll-Position zu erhalten). Details und Abwägung: [ADR 0008](decisions/0008-grosser-kalender-lazy-loading.md)
- Tap auf einen Tag schließt das Sheet, springt zu diesem Tag und zentriert die kleine Kalenderzeile neu
- Erste echte Bottom-Sheet-Komponente der App (Slide-up-Animation, abdunkelnder Backdrop) — etabliert das Muster für zukünftige Sheets, `rounded-sheet`-Token dadurch erstmals im Einsatz
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation), [features.md](features.md#workout-jsviewsworkoutjs--kernfunktion)

## 2026-08-30

### Changed (Routine entfernen per Toggle)
- Separaten "Keine Routine (entfernen)"-Button im Routine-Picker entfernt — erneuter Klick auf die bereits ausgewählte Routine (✓) entfernt sie jetzt stattdessen. Mit bereits begonnener Übung getestet: bleibt beim Entfernen korrekt erhalten. Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Fixed (Kalender-Layout korrigiert, X-Icon vergrößert)
- Vorheriger Ausrichtungs-Fix (items-start/items-end auf gleich breiten Grid-Spalten) war funktional 0px daneben, aber optisch falsch — brach die Zentrierung von Wochentag-Text und Tageszahl zueinander. Richtig gelöst mit `flex justify-between`: alle 7 Tage bleiben einheitlich in sich zentriert, werden als Ganzes gleichmäßig über die Breite verteilt (Montag/Sonntag landen dadurch automatisch an den Rändern). Verifiziert: 0px Randabweichung **und** exakt gleicher Abstand zwischen allen Tagen
- X-Balken des Dropdown-Icons vergrößert (7px→10px), Zentrierung von festem `margin-left` auf `translateX(-50%)` umgestellt, damit sie der jetzt mitanimierten Balkenbreite folgt
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Fixed / Added (Kalender-Inhaltsausrichtung, Icon-Animation)
- Montag-/Sonntag-**Inhalt** (Wochentag-Text, Tageszahl) war innerhalb seiner Spalte zentriert und wirkte dadurch eingerückt, obwohl die Spalte selbst schon pixelgenau lag — erste Spalte jetzt linksbündig, letzte rechtsbündig
- Chevron-zu-X-Morph-Animation für das Dropdown-Icon der Routine-Auswahl (zwei Balken schieben sich beim Öffnen zusammen, beim Schließen wieder auseinander, synchron mit der Popup-Animation)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Fixed (Kalender-Randausrichtung)
- Montag/Sonntag lagen nur in der zuletzt sichtbaren Woche pixelgenau an "Workout"-Überschrift bzw. Kalender-Icon an — in den übrigen Wochen 16px zu weit links, weil `scrollIntoView`/`scroll-snap` das eigene Container-Padding ignorierten. Behoben mit `scroll-padding` (`scroll-px-4`) statt einer JS-Heuristik; `gap` zwischen Wochenblöcken durch einen expliziten Abstandshalter-Div ersetzt (Safari/WebKit spielt `gap` + `scroll-snap` nicht immer zuverlässig zusammen). Für alle drei Wochen einzeln auf 0px Abweichung verifiziert. Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Changed (Workout-Tab Feinschliff Runde 3)
- Kalenderzeile zeigt nur noch ±1 Woche (Vorwoche/Folgewoche) statt ±2 Wochen
- Kalenderzeile von Flex-Prozent-Basis auf Wochenblöcke (CSS Grid) umgestellt — behebt einen angeschnitten sichtbaren nächsten Montag am rechten Rand (Rundungsfehler der vorherigen Prozent-Basis-Berechnung)
- Größerer Abstand (`gap-6`) zwischen den Wochenblöcken zur besseren Orientierung beim Wechsel zwischen Sonntag und Montag
- Routine-Popup poppt jetzt beim Öffnen aus der Dropdown-Pille heraus und beim Schließen wieder hinein (CSS-Keyframe-Animation, zweistufiges Schließen in `workout.js` für eine echte Exit-Animation trotz Full-Rerender-Modell)
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Changed (Workout-Tab Feinschliff Runde 2)
- Heute-Markierung im Kalender: Tageszahl wird grün, wenn heute nicht ausgewählt ist; bei Auswahl bleibt es beim Accent-Badge mit dunkler Zahl
- Kalenderzeile rastet jetzt pro voller Mo-So-Woche ein (`scroll-snap-align` nur auf Montags-Buttons) statt frei zu scrollen
- "Routinen"-Link neben der Routine-Auswahl entfernt
- Routine-Picker ist jetzt ein echtes Overlay (verdrängt den restigen Inhalt nicht mehr nach unten), schließt per Backdrop-Klick oder per X-Icon (ersetzt den Chevron bei geöffnetem Picker) statt über einen "Abbrechen"-Button; "Alle Routinen anzeigen" als neuer Eintrag innerhalb des Popups
- Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Changed (Workout-Tab UI-Feinschliff nach Referenz-Screenshots)
- Kalenderzeile ohne Einzel-Pill-Hintergrund pro Tag: nur die ausgewählte Tageszahl bekommt ein Accent-Badge, Wochentag als reiner Text. `scroll-snap` sorgt für ein Wochen-Swipe-Gefühl bei weiterhin durchgehendem ±2-Wochen-Scroll
- Relative Datumsbezeichnung ("Heute"/"Gestern"/"Morgen, {Datum}") statt durchgängig vollem Wochentag
- Routine-Auswahl als Dropdown-Pill + separater "Routinen"-Link (navigiert zum Routinen-Tab) statt "Wechseln"/"Entfernen"-Buttons; "Routine entfernen" jetzt als Option im Popup
- Nummerierte Sätze in der aufgeklappten Übungs-Karte
- "+ Übung hinzufügen" als dezenter, zentrierter Icon-Link statt voller Button — bleibt weiterhin reiner Platzhalter ohne Funktion
- Bewusst ignoriert: Statistics-/Premium-Tab, KI-Routine-Generierung/Wochenplanung, Zitat des Tages, Schloss-/Weight-Badge, Ziel-Satz-Zeile — keine dieser Funktionen existiert in Fitlog, letztere beide sind laut Konzept-Erweiterung Abschnitt 10 explizit ausgeschlossen. Details: [design-system.md](archiv/design-system-verlauf.md#komponenten-muster)

### Added / Changed (Workout-Tab, Abschnitt 10)
- Training-Tab durch neuen **Workout-Tab** ersetzt: Kalenderzeile (±2 Wochen um den ausgewählten Tag, automatisch zentriert, grüner Punkt an dokumentierten Tagen), natives Datums-Picker für Tage außerhalb des Fensters, Routine wählen/wechseln/entfernen als Popup-Liste, aufklappbares Übungs-Roster mit dynamischer Sortierung (begonnene Übungen zuerst nach Bearbeitungszeitpunkt, s. [ADR 0007](decisions/0007-workout-tab-tagesbasiertes-modell.md))
- Datenmodell: `workouts` bekommt ein `date`-Feld (Kalendertag statt Session-Start), neue Tabelle `workoutExercises` als Übungs-Roster pro Workout (Dexie-Schema auf Version 2)
- Lösch-Kaskaden erweitert: `deleteExercise`/`deleteRoutine` räumen jetzt auch unbegonnene `workoutExercises`-Einträge auf

### Removed (Workout-Tab, Abschnitt 10)
- **Verlauf-Tab entfernt** — der Kalender im Workout-Tab übernimmt diese Aufgabe (Entscheidung des Nutzers, ging über das Briefing hinaus)
- **Kein "Training beenden" mehr** — jeder Tag bleibt dauerhaft offen/bearbeitbar, `startedAt`/`finishedAt` auf `workouts` werden nicht mehr verwendet (Entscheidung des Nutzers)
- `startWorkout`, `finishWorkout`, `updateSet` aus `db.js` entfernt (Grundannahmen entfallen bzw. keine Aufrufstelle mehr). Als Konsequenz: nachträgliches Bearbeiten eines bereits erfassten Satz-Werts ist aktuell nicht mehr möglich (nur Hinzufügen/Löschen)

### Added (Zoom deaktiviert)
- Pinch- und Doppeltipp-Zoom unterbunden für ein native-app-ähnlicheres Bediengefühl: `touch-action: manipulation` auf `html`/`body` (Scrollen bleibt erlaubt), Viewport-Meta-Tag um `maximum-scale=1, user-scalable=no` ergänzt als Absicherung für andere Browser. Separat: globale `input { font-size: 16px }`-Regel gegen das automatische iOS-Zoom-in beim Fokussieren kleiner Eingabefelder. Bewusster Accessibility-Trade-off für privaten, kleinen Nutzerkreis, s. [architecture.md](architecture.md#pwa-mechanik)

### Added (Scrim hinter Glass-Nav)
- Abdunkelnder Verlaufs-Layer (`.nav-scrim`) zwischen Scroll-Inhalt und Bottom-Nav ergänzt, damit die durchscheinende Bar auch vor hellem/unruhigem Inhalt lesbar bleibt — eigenständig vom `backdrop-filter` der Bar, `pointer-events: none`, explizites Z-Index-Layering (Inhalt < Scrim < Nav). Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Changed (Glass-Effekt Bottom-Nav)
- Bottom-Navigation von deckendem `bg-surface` auf halbtransparenten Liquid-Glass-Look umgestellt (`backdrop-filter: blur(20px) saturate(160%)`, transparenter Hintergrund, Glaskanten-Rand, Specular-Highlight per `box-shadow`). Ausschließlich die Nav betroffen, alle anderen Komponenten bleiben deckend. Details: [design-system.md](archiv/design-system-verlauf.md#navigation)

### Changed (Design-Überarbeitung)
- Komplettes visuelles Redesign nach Briefing (Farben, Typografie, Radien, Abstände, Navigation) — reine Optik, keine Funktions-/Datenmodell-Änderung. Neue Palette (`#121212`/`#1E1E1E`/`#2A2A2A`/`#A3E635`/`#F5F5F5`/`#9B9BA1`), Bottom-Nav jetzt freischwebende Pillenform mit eigenen Icons statt vollflächigem Balken mit Text-only-Tabs, keine sichtbaren Trennlinien mehr (Abgrenzung nur über Hintergrundkontrast). Tokens zentral im inline `tailwind.config` in `index.html` (kein `tailwind.config.js`, s. ADR 0002). Details, Token-Tabellen und bewusst nicht umgesetzte Komponenten (Bottom-Sheet, Segmented Control, Charts — keine Entsprechung im aktuellen Funktionsumfang): [design-system.md](design-system.md)
- `manifest.json` Theme-/Background-Farbe an die neue Palette angeglichen (`#121212`)

### Fixed
- Service-Worker-Install nutzte `cache.addAll()` mit reinen URLs statt `cache: 'reload'`-Requests, wodurch der normale Browser-HTTP-Cache stellenweise veraltete Dateien lieferte, obwohl die Service-Worker-Cache-Version bereits hochgezählt war — fiel während der Design-Überarbeitung auf, betrifft aber grundsätzlich jedes Update, nicht nur diese Änderung

### Fixed (neu)
- Home-Bildschirm-App (standalone) hat neue Versionen nie von selbst übernommen, obwohl ein normaler Safari-Tab sie sofort zeigte. Ursache: iOS prüft bei standalone-PWAs deutlich seltener auf Service-Worker-Updates. Behoben durch expliziten `registration.update()`-Aufruf bei App-Start/`visibilitychange` plus automatischem Reload bei `controllerchange`. Lokal mit simuliertem Update verifiziert. **Hinweis**: Diese Änderung muss selbst erst einmal manuell (über Safari) auf die Geräte kommen, bevor sie für künftige Updates automatisch greift.

### Added
- Dokumentationsstruktur (`docs/`, ADRs, dieses Changelog, `README.md`, `CLAUDE.md`)
- Privates Repo `fitlog-infra` für Netzwerk-/Infrastruktur-Doku angelegt (getrennt vom öffentlichen `fitlog`-Repo)
- Nicht-funktionale Anforderungen (Browser-Scope, HTTPS, Performance, Robustheit) in `architecture.md` nachgetragen, waren bei der ersten Migration übersehen worden
- "Profil"-Tab (Username + Token, lokal via `localStorage`) als Vorbereitung für den geplanten Sync — Token-basierte Nutzertrennung ohne vollwertiges Login-System, s. [ADR 0006](decisions/0006-token-basierte-nutzertrennung.md). Sync selbst noch nicht aktiv, da kein Backend existiert.
- Profil-Tab: dedizierte Anzeige-Ansicht (aktuelles Profil + "Profil entfernen") und Leer-Zustand (Hinweis + "Profil hinzufügen") statt nur einem Formular

### Fixed
- Profil-Formular ließ sich komplett leer speichern (fehlende `required`-Attribute)
- Sichtbarkeits-Toggle fürs Token-Feld baute den Screen bei jedem Klick aus dem `localStorage` statt aus den aktuell getippten Werten neu auf, wodurch ungespeicherte Eingaben verloren gingen — Toggle komplett entfernt, Token ist jetzt unmaskiert
- Styling von "Profil entfernen" an "Profil hinzufügen" angeglichen (voller Button statt Textlink, rot statt grün)

### Korrigierte Fehldiagnose
- "Profil entfernen" wirkte beim Testen funktionslos — kurzzeitig wurde deswegen der Bestätigungsdialog entfernt. Ursache war aber kein Bug: `confirm()` wird in der automatisierten Browser-Testumgebung sofort mit "Abbrechen" beantwortet, ohne dass ein Dialog sichtbar wird. In einem echten, von einem Menschen bedienten Browser (z. B. Safari auf dem iPhone) funktioniert `confirm()` normal. Bestätigungsdialog wieder eingebaut, jetzt korrekt mit simuliertem "OK" verifiziert.

### Removed
- Home-Tab mit tageszeitabhängigem Spruch (deterministisch ausgewählt, Playfair-Display-Font lokal eingebunden) — vollständig implementiert, dann auf ausdrücklichen Wunsch per `git revert` wieder entfernt. Kein funktionaler Nutzen für den aktuellen Scope.

### Fixed
- App-Icon zeigte auf dem Home-Bildschirm nur eine schwarze Fläche statt der Hantel-Grafik. Ursache: fehlendes Runden auf Pixelkoordinaten beim Herunterskalieren des generierten Icons auf 192px/180px — Fill-Routine schrieb dadurch auf nicht-indexierte Array-Properties statt echter Pixel. Nur die 512px-Variante war zufällig unbetroffen.
- Überschriften/Buttons oben wurden von der iOS-Statusleiste (Uhrzeit, Akku, Empfang) verdeckt. Ursache: `safe-top`-CSS-Klasse existierte, wurde aber nirgends angewendet.

## 2026-08-29

### Added
- Initiales PWA-Grundgerüst: Manifest, Service Worker (App-Shell-Caching), Dexie-Schema, Bottom-Tab-Navigation, generierte App-Icons
- Vier Kern-Flows implementiert: Übungen, Routinen, Training (inkl. Progressive-Overload-Vorbefüllung, Persistenz über App-Neustart), Trainingsverlauf
- Deployment auf GitHub Pages (öffentliches Repo, HTTPS für Service-Worker-Test auf echtem iPhone)

### Fixed
- Service-Worker-Installation scheiterte komplett, weil `cache.addAll()` im `cors`-Modus an fehlenden CORS-Headern von `cdn.tailwindcss.com` scheiterte — CDN-Skripte werden seither einzeln im `no-cors`-Modus gecacht
- Gewicht/Wiederholungen-Eingabefelder liefen auf schmalen Bildschirmen über den Rand hinaus (Inputs erben Breite nicht automatisch von verschachtelten, nicht-flex Eltern-Containern) — behoben mit expliziter `w-full`-Klasse

## 2026-08-28

### Added
- Ursprüngliches Konzept-Dokument (Scope, Tech-Stack, Datenmodell, User Flows, UI/UX-Anforderungen, Nicht-funktionale Anforderungen, spätere Erweiterungen)
