# 0058 – Commit-Nummer kommt vom Server

**Status:** Gültig

## Kontext

Der Profil-Tab soll neben der Version den Commit zeigen. Die App hat keinen Build-Schritt, und eine eingecheckte Datei kann ihren eigenen Commit nicht enthalten.

## Entscheidung

Nur der eigene Server setzt die Nummer ein: `js/build.js` ist im Repo leer und wird beim Ausliefern ersetzt. Gelesen wird sie beim Start aus den Git-Dateien; das Image enthält dafür nur `HEAD`, `refs` und `packed-refs`. Auf GitHub Pages bleibt die Nummer leer.

Weil die Datei zur App-Shell gehört, cacht der Service Worker sie zusammen mit dem Code.

Verworfen: Abfrage zur Laufzeit (zeigte den Stand des Servers, nicht den der installierten App), Übergabe als Build-Argument (ändert die Update-Befehle).

## Konsequenzen

- Die Update-Befehle auf dem Server bleiben gleich.
- Die App holt neue Dateien nur bei geändertem `CACHE_NAME`. Ein Commit ohne neue Version (z. B. nur Doku) ändert die angezeigte Nummer nicht.
- Der Image-Bau setzt einen Git-Klon voraus.
