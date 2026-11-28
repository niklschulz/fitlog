# ADR 0049: App-Icon als Gipfelzeichen

**Status:** Gültig

## Kontext

Das bisherige Icon war eine grüne Pixel-Hantel auf Blau-Schwarz, ohne Bezug zur App-Palette (`accent` ist `#B5EB98`). Ein KI-Entwurf lieferte ein besseres Motiv (aufsteigende Striche mit Gipfel), hatte aber Schwächen: eingebackene Rundung samt schwarzem Rand (iOS maskiert selbst, ergibt doppelte Ecken), abweichendes Limettengrün, schlammiger Farbverlauf, uneinheitliche Strichbreiten und Lücken, optisch nicht zentriert.

## Entscheidung

- Motiv beibehalten, geometrisch bereinigt: drei parallele 45°-Striche mit runden Enden, derselben Stärke und denselben Lücken; der mittlere läuft in einen kürzeren Abstieg aus (Gipfel, Fortschritt, PR). Die Nebenstriche enden auf gleicher Höhe.
- Farben aus den Tokens: Zeichen `accent`, Hintergrund radialer Verlauf `surface` → `base`, kein Farbverlauf im Zeichen.
- Vollflächiges Quadrat ohne Rundung. Zeichen mittig und innerhalb der Maskable-Sicherheitszone, Manifest `purpose: "any maskable"`.
- Quelle ist `scripts/build-icons.mjs` (parametrisch, erzeugt `scripts/icon.svg` und die PNGs).

## Folgen

- Bereits installierte iOS-Home-Bildschirm-Icons ändern sich erst nach Entfernen und Neu-Hinzufügen.
- Änderungen am Icon laufen über das Skript, nicht durch Bearbeiten der PNGs.
