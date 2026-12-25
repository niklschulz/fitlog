# 0052 – Merkliste für den Abgleich

**Status:** Gültig

## Kontext

Der Abgleich mehrerer Geräte soll nur Änderungen übertragen (s. [architecture.md](../architecture.md#sync--infrastruktur-geplant-noch-nicht-gebaut)). Die App löscht Datensätze bisher spurlos, und geschrieben wird an vielen Stellen.

## Entscheidung

- Tabelle `changes` (Schema-Version 8), ein Eintrag je Datensatz: `key, table, recordId, changedAt, deleted, rev`. Der Inhalt wird nicht kopiert.
- Die Notiz entsteht in einer Dexie-Middleware (`js/journal.js`), in derselben Transaktion wie die Änderung. Neue Datenfunktionen brauchen nichts zu beachten.
- Nicht notiert: Schema-Upgrades und das Anlegen der Standard-Übungen (sonst würde ein neues Gerät Notizen anderer Geräte überschreiben).
- Das Upgrade merkt den vorhandenen Bestand einmal mit dessen Änderungsstand vor.
- Einstellungen liegen in `localStorage` und bekommen nur einen Änderungszeitpunkt (`getSettingsChangedAt()`).
- Die Merkliste gehört nicht ins Backup. Ein Import notiert Entferntes als gelöscht und Eingespieltes als geändert.

## Konsequenzen

- Bis zum Abgleich wird die Merkliste nie geleert. Sie wächst höchstens auf einen Eintrag je jemals vorhandenem Datensatz.
- Eine neue Daten-Tabelle muss in `DATA_TABLES` (`js/journal.js`) stehen, sonst wird sie weder notiert noch gesichert.
