# 0057 – Statusleiste nicht mehr durchsichtig

**Status:** Gültig

## Kontext

Unter iOS 27 liegt in der installierten App mit `black-translucent` ein Weichzeichner des Systems unter der Statusleiste, der bis in die Seitenüberschriften reicht. Laut [Untersuchung von rexdotsh](https://github.com/rexdotsh/ios-pwa-top-blur) lässt er sich in diesem Modus nicht per Seite abschalten. Apple dokumentiert das Verhalten nach unserem Stand nicht.

## Entscheidung

Das Meta-Tag `apple-mobile-web-app-status-bar-style` entfällt. Die Seite beginnt damit unterhalb der Statusleiste. `viewport-fit=cover` bleibt für die Safe-Area unten.

Verworfen: zusätzlicher Abstand über den Überschriften. Er kostet Platz auf jeder Seite und hängt an einem geschätzten Wert.

## Konsequenzen

- iOS übernimmt die Einstellung erst beim Hinzufügen zum Home-Bildschirm. Das Entfernen der App kann die lokalen Daten löschen: vorher im Profil-Tab exportieren, danach importieren.
- Inhalt scrollt nicht mehr unter Uhr und Akku durch.
- Auf einem iPhone noch nicht bestätigt.
