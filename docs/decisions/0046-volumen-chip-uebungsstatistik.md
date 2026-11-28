# 0046 – Chip „Volumen“ in der Übungs-Statistik

**Status:** Überholt durch ADR 0047

Am 2026-11-28 überholt: Für eine einzelne Übung zeigt der Chip das Volumen pro Trainingstag, s. [ADR 0047](0047-volumen-chip-pro-trainingstag.md).

## Kontext

Das Verlaufs-Diagramm der Übungs-Statistik ([ADR 0043](0043-verlaufs-diagramm-und-gemeinsame-linien-komponente.md)) zeigt Größen mit einem Wert je Trainingstag. Gewünscht war zusätzlich das Volumen, mit der Logik des Volumen-Diagramms im Übersicht-Reiter.

## Entscheidung

- Vierter Chip **Volumen** (nach „Maximale Reps“), nur auf die Sätze der Übung gefiltert, sonst die Logik des Übersicht-Reiters ([ADR 0023](0023-volumen-chart-zeitraum-reiter.md), [ADR 0026](0026-volumen-chart-eine-datenreihe.md)): Gewicht × Wiederholungen je Kalenderwoche, gleitender Durchschnitt über 4 Wochen, nur vollständige Wochen, leere Wochen laufen flach weiter, Zeitraum = 13 / 52 / alle Wochen, Sätze mit 0 kg zählen mit 0.
- Damit weicht der Chip bewusst von den anderen Größen ab: ein Punkt pro Woche statt pro Trainingstag, Wochen gleichmäßig verteilt statt tagesgenauer Zeit-Achse, heutige Sätze erscheinen erst nach Ende der Woche.
- Kopfzeile wie bei den anderen Größen (Wert des gewählten Punkts), darunter „KW 47 · 2026“. Keine Prozent-Veränderung.
- Die Wochen-Logik ist aus `js/views/statistics.js` nach `js/weeklyVolume.js` verschoben (eine Quelle für beide Diagramme). `toISODate`, `addDays` und `mondayOf` liegen dafür in `js/dates.js`, `js/db.js` exportiert sie weiter.
- Y-Achse: Ab 1000 kg Schritte ab 100 statt ab 1000 wie im Übersicht-Reiter, weil die Werte einer einzelnen Übung kleinere Spannen haben und die Linie sonst flach gedrückt würde.
- Der Bestwert „Volumen“ bleibt der beste Einzelsatz.

## Konsequenzen

- Jede Größe in `CHART_METRICS` (`js/exerciseStatsPanel.js`) bringt jetzt auch X-Achse, Tick-Format und Beschriftungen mit; `DAILY_METRIC` liefert die gemeinsamen Werte der tagesbezogenen Größen.
