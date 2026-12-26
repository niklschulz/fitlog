# 0059 – Rückfragen als deckendes Sheet

**Status:** Gültig

## Kontext

Im Action Sheet aus [ADR 0029](0029-action-sheet-saetze-und-uebung-entfernen.md) stand die Frage klein und grau über der Aktion und ging unter. Außerdem war jede Aktion rot, auch „Verbinden“.

## Entscheidung

Der Nutzer hat aus drei Entwürfen das deckende Blatt von unten gewählt: Symbol, Frage in `text-card-title`, optional eine Erklärung, darunter Aktion und „Abbrechen“. Rot nur, wenn etwas verloren geht, sonst Grün. Schnittstelle und Verhalten von `showActionSheet()` bleiben, neu sind `detail`, `tone` und `icon`.
