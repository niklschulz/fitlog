# 0048 – Tabelle „Reps-Schätzung & 1RM“

**Status:** Gültig

## Kontext

Nach dem Vorbild der Referenz-App soll die Übungs-Statistik zeigen, welches Gewicht bei 1 bis 12 Wiederholungen zu erwarten ist und was tatsächlich geschafft wurde. Die Referenz-App nutzt dafür offenbar eine feste Prozent-Tabelle.

## Entscheidung

- **Anteile nach Brzycki** (umgestellte Formel aus [ADR 0042](0042-einrm-brzycki.md)): Anteil = (37 − Reps) / 36, Gewicht = 1RM × Anteil. Keine zweite Prozent-Tabelle, damit Tabelle, Bestwert und Diagramm denselben 1RM bedeuten.
- **1RM** = der Bestwert „1RM“ des gewählten Zeitraums, weiterhin nur aus Sätzen mit 1 bis 10 Wiederholungen. Die Zeilen 11 und 12 rechnen die Formel nur vorwärts über diese Grenze hinaus.
- **Bestleistung** = schwerster Satz mit Gewicht über 0 und **genau** dieser Wiederholungszahl im Zeitraum, bei Gleichstand der früheste.
- **Zeilen** 1 bis 12 (`REPS_TABLE_MAX_REPS`), immer alle; fehlende Werte als „–“.
- **Anzeige:** ganz unten im Panel (`js/exerciseStatsPanel.js`), damit auf beiden Übungsseiten. Gewicht mit einer Nachkommastelle wie der Bestwert, nicht auf Scheiben-Schritte gerundet; Prozent ganzzahlig; Datum mit Jahr.
- Berechnung: `computeRepsTable()` in `js/exerciseStats.js`.

## Konsequenzen

- Die Prozentwerte weichen von der Referenz-App ab (z. B. 97 statt 95 % bei 2 Wiederholungen).
- In den Zeilen 11 und 12 kann die Bestleistung über dem geschätzten Gewicht liegen, weil diese Sätze nicht in den 1RM eingehen.
- Ohne Satz mit 1 bis 10 Wiederholungen im Zeitraum bleiben die geschätzten Gewichte leer.
