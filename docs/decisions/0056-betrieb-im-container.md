# 0056 – Betrieb im Container und tägliche Kopie

**Status:** Gültig

## Kontext

Der Server soll auf einem Raspberry Pi getrennt von anderen Anwendungen laufen und Fehler im Abgleich überstehen.

## Entscheidung

- `server/Dockerfile` (Node 24, ohne Zusatzpakete) enthält nur die App-Dateien und den Server, läuft als Benutzer ohne Rechte und bringt den Befehl `fitlog-user` mit. Die Container-Konfiguration mit den Netzdetails liegt im privaten Infrastruktur-Repo.
- Der Server legt je Tag eine Kopie der Datenbank an (`VACUUM INTO`) und behält 30.
- Nach dem Zurückspielen sorgt `fitlog-user restored` für eine neue Serverkennung; die Geräte gleichen dann vollständig ab.

## Konsequenzen

- Die Kopien liegen auf demselben Speicher; gegen dessen Verlust hilft nur eine Sicherung außer Haus.
- Nach dem Zurückspielen bringen die Geräte ihren Stand wieder ein. Einen dort schon angekommenen Fehler macht die Kopie allein nicht rückgängig.
