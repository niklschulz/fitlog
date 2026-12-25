# 0054 – Zusammenführen auf dem Server

**Status:** Gültig

## Kontext

Mehrere Geräte einer Person ändern Daten, auch ohne Verbindung. Der Server muss sie zu einem Stand vereinen ([ADR 0052](0052-merkliste-fuer-den-abgleich.md)).

## Entscheidung

- Ein Endpunkt `POST api/sync` nimmt Änderungen an und liefert in derselben Antwort, was das Gerät seit seiner laufenden Nummer noch nicht kennt. Höchstens 2000 Änderungen je Anfrage, Antworten seitenweise (`more`).
- Je Datensatz gilt die spätere Änderung als Ganzes (`changedAt` des Geräts, Zukunft wird gekürzt). Das unterlegene Gerät bekommt den Serverstand zurück.
- Ob zwei Änderungen voneinander wussten, entscheiden die laufende Nummer und die Gerätekennung, nicht die Uhr:
  - Neue Sätze eines Geräts, das eine Löschung nicht kannte, stellen Übung, Training und Übungs-Eintrag wieder her, in beiden Reihenfolgen des Eintreffens.
  - Kannte das löschende Gerät die Sätze, bleibt gelöscht. Verwaiste Verlaufs-Sätze sind dann gewollt ([ADR 0004](0004-loesch-kaskaden.md)).
- Routine-Verknüpfungen zu Gelöschtem werden entfernt; `startedAt` wird aus vorhandenen Sätzen ergänzt.
- Löschungen bleiben als Markierung mit letztem Inhalt erhalten.
- Die Datenbank hat eine eigene Kennung. Passt sie oder die Nummer nicht (zurückgespielt, neu aufgesetzt), antwortet der Server mit 409 und das Gerät gleicht vollständig ab.

## Konsequenzen

- Gleichzeitige Änderungen verschiedener Felder desselben Datensatzes gehen bis auf die spätere verloren.
- Das Gerät muss Serverstände auch dann übernehmen, wenn sie seine eigene Löschung aufheben.
- Wird eine wegen unbekannter Sätze wiederhergestellte Übung nicht gewollt, muss sie erneut gelöscht werden.
