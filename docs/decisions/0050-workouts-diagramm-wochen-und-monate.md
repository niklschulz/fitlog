# ADR 0050: Workouts-Diagramm mit Wochen- und Monatsansicht

**Status:** Gültig

## Kontext

Die Karte „Workouts pro Woche“ zeigte nur die letzten 8 Wochen. Ein Überblick über ein ganzes Jahr fehlte.

## Entscheidung

- Titel „Workouts“, darunter ein Schalter 3M/1J: 3M mit 12 Wochenbalken, 1J mit 12 Monatsbalken eines Kalenderjahres.
- 1J ist bewusst ein Kalenderjahr mit Jahreswechsel, anders als „1J“ im Volumen-Chart (letzte 52 Wochen). So lassen sich Jahre vergleichen.
- Kein „Max“: Ältere Jahre erreicht man über den Jahreswechsel.
- Bei zwölf schmalen Balken steht „KW“ nur einmal an der Achse und die Monate sind mit einem Buchstaben beschriftet.
- Die Zählung liegt als reine Funktionen in `js/workoutCounts.js` (getestet).
