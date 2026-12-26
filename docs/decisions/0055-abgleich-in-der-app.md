# 0055 – Abgleich in der App

**Status:** Gültig

## Kontext

Die App muss ihre Merkliste ([ADR 0052](0052-merkliste-fuer-den-abgleich.md)) an den Server geben und Neues übernehmen ([ADR 0054](0054-zusammenfuehren-auf-dem-server.md)), ohne beim Eingeben zu stören.

## Entscheidung

- `js/sync.js` enthält den Ablauf ohne DOM, `js/syncController.js` die Auslöser. Kein Knopf.
- Aktiv nur, wenn `api/me` einen Anmeldenamen liefert. Über GitHub Pages gleicht die App nicht ab; der Profil-Tab zeigt dort „Kein Tailscale-User verbunden“.
- Der Stand (Gerätekennung, laufende Nummer, Server, Person) liegt in der Tabelle `syncState` (Schema-Version 9) und wird mit den übernommenen Daten in einer Transaktion geschrieben.
- Ein Gerät gehört zur ersten Person, mit der es abgeglichen hat. Davor fragt die App nach („Verbinden“ / „Nicht jetzt“, erneut beim nächsten Start).
- Ein Datensatz mit noch nicht gesendeter Änderung wird nicht überschrieben; der Server entscheidet beim Senden.
- Neu gezeichnet wird nur, wenn keine Unterseite, kein Sheet, kein Eingabefeld und keine Berührung aktiv ist.
- Der Profil-Reiter verliert Benutzername und Token; der alte Eintrag in `localStorage` wird gelöscht. Ein Import weist darauf hin, dass er auch die anderen Geräte ersetzt.

## Konsequenzen

- Nur bei geöffneter App; iOS erlaubt keinen Abgleich im Hintergrund.
- Eine offene Unterseite zeigt fremde Änderungen erst nach dem Zurückgehen.
- Ein Gerät einer anderen Person zuzuordnen, ist nur durch Löschen der Website-Daten möglich.
