# 0053 – Server-Grundgerüst und Zugang über die Tailscale-Identität

**Status:** Gültig

## Kontext

Der Server soll die App selbst ausliefern ([ADR 0032](0032-app-vom-server-ausliefern.md)) und die Daten mehrerer Personen getrennt halten. [ADR 0006](0006-token-basierte-nutzertrennung.md) sah dafür einen Token pro Person vor; `tailscale serve` meldet den Anmeldenamen aber selbst.

## Entscheidung

- Keine Tokens, keine Passwörter: `api/...` wird anhand der Kopfzeile `Tailscale-User-Login` geprüft, gegen eine Liste in der Datenbank des Servers. Löst ADR 0006 ab.
- Die Liste wird nur auf dem Server geändert (`server/fitlog-user.js add|list|remove`). `remove` sperrt, löscht nichts.
- Node.js ab Version 24 ohne Zusatzpakete, SQLite über `node:sqlite` (`server/`).
- Ausgeliefert werden nur die Dateien der App-Shell aus `sw.js`, nach fester Liste.
- Änderungen nur mit der eigenen `Origin` (`FITLOG_ORIGIN`) und als JSON, keine CORS-Freigabe, Sicherheits-Kopfzeilen samt Content Security Policy, Bremse für abgelehnte Versuche.
- Standardmäßig nur auf der lokalen Schleife erreichbar.

## Konsequenzen

- Die Kopfzeile ist nur vertrauenswürdig, solange der Server ausschließlich über `tailscale serve` erreichbar ist. Eine andere Erreichbarkeit erlaubt jedem, sich als jemand anderes auszugeben.
- Der Profil-Reiter mit Benutzername und Token wird mit dem Abgleich in der App angepasst.
- Die Begrenzung der Anfragegröße kommt mit dem ersten Endpunkt, der Daten annimmt.
