# ADR 0049: App-Icon als diagonale Hantel

**Status:** Gültig

## Kontext

Das bisherige Icon war eine grüne Pixel-Hantel auf Blau-Schwarz, ohne Bezug zur App-Palette (`accent` ist `#B5EB98`). Mehrere Entwürfe (Gipfelzeichen, F-Monogramm, Kettlebell, Hantelscheibe, abstrakte Formen) wurden verworfen. Gewünscht war ein kräftiges, kontrastreiches Symbol mit klarem Workout-Bezug.

## Entscheidung

- Motiv: eine Hantel, um 45° gedreht, mittig im Bild. Zeichen in `accent`, Hintergrund flach `base` (passt zu `theme_color`/`background_color` im Manifest).
- Innenscheiben und Griff sind eine einzige Kontur; der Griff geht über Hohlkehlen nahtlos in die Scheiben über. Die kleinen Außenscheiben stehen mit Lücke frei daneben.
- Vollflächiges Quadrat ohne Rundung. Das Zeichen liegt innerhalb der Maskable-Sicherheitszone, Manifest `purpose: "any maskable"` (iOS und Android maskieren selbst, eine eingebackene Rundung würde doppelte Ecken ergeben).
- Quelle ist `scripts/build-icons.mjs` (parametrisch, erzeugt `scripts/icon.svg` und die PNGs).

## Folgen

- Bereits installierte iOS-Home-Bildschirm-Icons ändern sich erst nach Entfernen und Neu-Hinzufügen.
- Änderungen am Icon laufen über das Skript, nicht durch Bearbeiten der PNGs.
