# 0047 – Chip „Volumen“ pro Trainingstag

**Status:** Gültig

## Kontext

[ADR 0046](0046-volumen-chip-uebungsstatistik.md) hatte für den Chip „Volumen“ der Übungs-Statistik die Wochen-Logik des Übersicht-Reiters übernommen. Für eine einzelne Übung passt sie schlecht: Heutige Sätze erscheinen erst nach Ende der Woche, der 4-Wochen-Durchschnitt verdeckt die einzelne Einheit, Trainingspausen laufen als flache Linie weiter, und der Chip verhält sich anders als die übrigen Größen.

## Entscheidung

- Ein Punkt pro Trainingstag, Wert = Summe aus Gewicht × Wiederholungen aller Sätze des Tages (`computeVolumeSeries()` in `js/exerciseStats.js`). Keine Glättung.
- X-Achse, Kopfzeile (Wert und Datum), Auswahl und Leerzustand wie bei den anderen Größen ([ADR 0043](0043-verlaufs-diagramm-und-gemeinsame-linien-komponente.md)).
- Sätze mit 0 kg zählen mit 0.
- Y-Achse ab 1000 kg in der „k“-Kurzform mit Schritten ab 100.
- Der Bestwert „Volumen“ bleibt der beste Einzelsatz und ist daher meist kleiner als der Diagrammwert.
- Der Übersicht-Reiter bleibt unverändert. Seine Wochen-Logik bleibt in `js/weeklyVolume.js`.

## Konsequenzen

- Die Linie schwankt stärker als ein Wochendurchschnitt, etwa bei leichten Einheiten.
