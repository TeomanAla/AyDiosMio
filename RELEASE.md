# Neue Version veröffentlichen

Versionen zählen nach 0.X.Y: **neue Funktion** erhöht X (Y wieder 0), **Korrektur oder Anpassung** erhöht Y.
Bei jeder Version müssen drei Stellen zusammenpassen:

| Datei | Was | Beispiel |
|---|---|---|
| `app-config.js` | `version:` | `version: '0.1.2',` |
| `sw.js` | `const CACHE` (neuer Name, damit installierte Apps die neuen Dateien holen) | `const CACHE = 'aydiosmio-v0.1.2';` |
| `changelog.html` | neuer Eintrag ganz oben | `<h2>Version 0.1.2 …` |

## Mit dem Skript (empfohlen, braucht Node.js)

```
node tools/release.js fix "Text für den Changelog"
node tools/release.js funktion "<b>Neue Funktion:</b> Beschreibung" "Zweiter Punkt"
```

- `--probe` zeigt nur an, was sich ändern würde.
- `--datum "5. Dezember 2026"` setzt ein anderes Datum als heute.
- `node tools/release.js check` prüft nur, ob die drei Stellen zusammenpassen.

## Checkliste

1. Änderungen am Code fertig. Kommt der Code aus der Karate-App (`app.js`, `teonet.js` sind dort gleich),
   die Dateien von dort übernehmen und im Changelog „Programmcode auf dem Stand der Karate-App 0.X.Y“ vermerken.
2. Neue Dateien (z. B. Icons, Skripte) auch in die Liste `DATEIEN` in `sw.js` eintragen.
3. `node tools/release.js fix|funktion "…"` ausführen (oder die drei Stellen oben von Hand ändern).
4. Hochladen: `app-config.js`, `sw.js`, `changelog.html` und alle geänderten Dateien.
5. Nach ein paar Minuten auf aydiosmio.teonet.at prüfen: unten steht die neue Versionsnummer
   (evtl. Seite einmal neu laden).
