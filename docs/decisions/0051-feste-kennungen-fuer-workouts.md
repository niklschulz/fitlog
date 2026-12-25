# 0051 – Feste Kennungen für Workouts und Workout-Übungen

**Status:** Gültig

## Kontext

Für den geplanten Abgleich mehrerer Geräte über den eigenen Server (s. [architecture.md](../architecture.md#sync--infrastruktur-geplant-noch-nicht-gebaut)) gilt weiter: höchstens ein Workout pro Kalendertag, jede Übung höchstens einmal je Workout. Mit Zufalls-UUIDs würden zwei Geräte, die offline denselben Tag beginnen, zwei Datensätze anlegen. Ein Unique-Index auf `date` würde das nur ablehnen, nicht zusammenführen.

## Entscheidung

- `workouts.id` = `workout-<date>`, `workoutExercises.id` = `<workoutId>:<exerciseId>` (`js/recordIds.js`). Alle anderen Tabellen behalten UUIDs ([ADR 0003](0003-dexie-uuid-datenmodell.md)).
- Schema-Version 7 stellt den Bestand in der Upgrade-Transaktion um und verschmilzt Doppelte: Sätze bleiben alle erhalten; beim Übungs-Eintrag gelten der früheste `startedAt`, beide Notizen und im Zweifel "manuell hinzugefügt".
- Der Backup-Import wendet dieselbe Umstellung auf ältere Dateien an.
- `getOrCreateWorkoutForDate()` prüft und legt in einer Transaktion an. Ein Unique-Index ist damit nicht nötig.

## Konsequenzen

- Eine Routine mit doppelter Übung erzeugt im Tages-Workout nur noch einen Eintrag.
- Datum eines Workouts und Übung eines Eintrags sind Teil der Kennung und dürfen nicht nachträglich geändert werden.
