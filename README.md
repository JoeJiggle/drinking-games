# Schwips

Private Party-PWA mit Trinkspielen für das iPhone (früher „DrinkingGames“; Repository-Name, Adresse sowie die internen Namen von Datenbank und Cache sind absichtlich gleich geblieben). Reines HTML, CSS und JavaScript ohne Build-Schritt: Die Dateien im Repository sind direkt die fertige App. Kein Konto, keine Cloud, kein Tracking, keine externen Abfragen.

Aktuell spielbar:
- **Ich hab noch nie / Never Have I Ever** – Kategorien Harmlos, Party, Spicy, mit Sonderkarten
- **Wahrheit oder Pflicht / Truth or Dare** – reihum, Verweigern kostet 2 bzw. 3 Schlucke, nach zweimal Wahrheit ist Pflicht dran, Countdown bei Aufgaben mit Zeitlimit, Rückblick am Ende
- **Wer würde eher …? / Who's Most Likely To…?** – Abstimmung per Zeigen (Gewählte antippen) oder geheim reihum mit Ergebnis-Diagramm, gelegentliche Duelle zwischen zwei Personen, Rückblick am Ende
- **Party-Mix / Party Mix** – gemischter Stapel aus Aufgaben, „Alle, die …“, Regeln mit begrenzter Laufzeit, Mini-Spielen, Duellen und Abstimmungen; Spiellänge 25/40/60 Karten

Die App startet auf Englisch; die Flagge oben im Hub wechselt die Sprache.

**Einstellungen:** Bildschirm anlassen, Spicy ausblenden, Trinkstärke (rechnet alle Schluckzahlen um), Spicy-Paare, Spieloptionen pro Spiel, Design hell/dunkel/automatisch, große Schrift, Animationen reduzieren, eigene Karten, aussortierte Karten zurücksetzen, nach Updates suchen, alles zurücksetzen.

## Aufbau

```
index.html, manifest.webmanifest, sw.js   App-Hülle, PWA-Beschreibung, Offline-Cache
css/app.css                               gesamte Gestaltung (hell/dunkel automatisch)
js/app.js                                 Start der App
js/version.js                             APP_VERSION
js/router.js                              Zustand + zentrale render()-Funktion
js/db.js                                  IndexedDB-Wrapper (Sprache, Spielerliste)
js/i18n.js                                Sprache Deutsch/Englisch
js/players.js                             Spielerliste
js/core/                                  Logik ohne DOM (mit Node getestet)
  placeholders.js                         Platzhalter in Kartentexten
  matching.js                             faire Auswahl von Personen, gemischte Paare
  random.js                               Mischen und Zufall
js/games/registry.js                      Liste aller Spiele
js/games/never/game.js                    Spiellogik „Ich hab noch nie“
js/games/truthordare/game.js              Spiellogik „Wahrheit oder Pflicht“
js/games/mostlikely/game.js               Spiellogik „Wer würde eher …?“
js/games/partymix/game.js                 Spiellogik „Party-Mix“
js/ui/                                    gemeinsame Bausteine der Oberfläche
content/ui.de.json, ui.en.json            alle Oberflächentexte
content/games/<spiel>/game.json           Name, Farbe, Icon, Regel, Kategorien
content/games/never/cards.json            Aussagen
content/games/never/specials.json         Sonderkarten
content/games/truthordare/truths.json     Wahrheits-Fragen
content/games/truthordare/dares.json      Pflicht-Aufgaben
content/games/mostlikely/questions.json   Fragen „Wer würde am ehesten …?“
content/games/partymix/cards.json         Karten „Party-Mix“
scripts/                                  Hilfsskripte (Server, Icons, Browser-Test)
tests/                                    automatische Tests
```

## Neue Karten hinzufügen

In `content/games/never/cards.json` eine Zeile nach diesem Muster ergänzen (Komma zwischen den Karten nicht vergessen, die `id` muss eindeutig sein):

```json
{ "id": "party-43", "cat": "party", "de": "Ich hab noch nie …", "en": "Never have I ever …" }
```

Sonderkarten in `specials.json`:

```json
{ "id": "g-23", "cat": "general", "players": 1, "de": "{p1} trinkt mit {p1:seinem|ihrem} Lieblingsmenschen.", "en": "{p1} drinks with {p1:his|her} favourite person." }
```

### Platzhalter

| Schreibweise | Bedeutung |
|---|---|
| `{p1}`, `{p2}` | Name der 1. bzw. 2. Person |
| `{p1:er\|sie}` | Wortform je nach Geschlecht: links männlich, rechts weiblich (z. B. `{p2:ihm\|ihr}`, `{p1:der Jüngste\|die Jüngste}`, `{p1:him\|her}`) |
| `{s:2}` | Anzahl Schlucke – wird mit der Trinkstärke umgerechnet (leicht ≈ halb, hart ≈ anderthalbfach) |
| `{s:3\|Schluck\|Schlucke}` | Anzahl mit passender Einzahl/Mehrzahl, z. B. „1 Schluck“ / „5 Schlucke“ |

Schluckzahlen in Karten daher immer als `{s:…}` schreiben, nicht als feste Zahl.

### Angaben pro Sonderkarte

| Feld | Bedeutung |
|---|---|
| `cat` | `general` (immer) oder `spicy` (nur wenn Spicy gewählt ist) |
| `players` | wie viele Personen die Karte braucht |
| `match: "mixed"` | Paare bevorzugt geschlechtergemischt (ca. 80 %), gilt im Spicy-Preset |
| `needs: {"f": 1, "m": 1}` | Karte nur, wenn so viele Frauen/Männer mitspielen |
| `slots: ["f", "any"]` | Person 1 muss eine Frau sein, Person 2 beliebig |

### Wahrheit oder Pflicht

Wahrheiten in `truths.json`, Pflichten in `dares.json`. Die Aufgabe richtet sich immer an die Person, die dran ist (`{p1}`). Mit `"players": 2` wählt die App eine zweite Person `{p2}` aus, mit `"timer": 30` erscheint ein Countdown-Knopf auf der Karte:

```json
{ "id": "d-party-41", "cat": "party", "players": 2, "timer": 30, "de": "Tanz 30 Sekunden mit {p2}.", "en": "Dance with {p2} for 30 seconds." }
```

Schlucke beim Verweigern, Beschriftungen und der Rückblick stehen in `content/games/truthordare/game.json`.

### Wer würde eher …?

Fragen in `questions.json`, immer als ganze Frage und geschlechtsneutral formuliert (ohne Personen-Platzhalter):

```json
{ "id": "m-party-41", "cat": "party", "de": "Wer würde am ehesten …?", "en": "Who's most likely to…?" }
```

### Party-Mix

Karten in `cards.json` mit `type`: `task` (Aufgabe), `all` (Alle, die …), `rule` (Regel), `game` (Mini-Spiel), `duel` (Duell, immer `"players": 2`), `vote` (Zeige-Abstimmung). Regeln brauchen zusätzlich `end` – den Text, der erscheint, wenn die Regel nach 6–10 Karten vorbei ist:

```json
{ "id": "pm-party-41", "cat": "party", "type": "rule", "players": 1,
  "de": "Neue Regel: {p1} darf nur flüstern. Jeder Patzer kostet {s:1}.",
  "en": "New rule: {p1} may only whisper. Every slip costs {s:1}.",
  "end": { "de": "{p1} darf wieder laut reden.", "en": "{p1} may talk out loud again." } }
```

Nach dem Ändern `npm test` ausführen: Der Test meldet fehlende Übersetzungen, doppelte ids und Tippfehler in Platzhaltern.

## Neues Spiel hinzufügen

1. Ordner `content/games/<id>/` mit `game.json` (Name, Tagline, Regel, Farben, Icon – jeweils `de` und `en`) und eigenen Kartendateien.
2. Spiellogik in `js/games/<id>/game.js` mit `loadContent(base)` und `createSession({ content, players, categories })`. Die Sitzung liefert `next()`, `prev()`, `total`, `canGoBack()` und `played()`; jede Karte hat `theme`, `text: { de, en }` und `players`. Dann übernimmt die gemeinsame Kartenanzeige alles Weitere (Wischen, Fortschritt, Pause, Ende-Bildschirm, Sprachwechsel). Optional: Karten mit `actions` (eigene Knöpfe, ausgelöst über `act(id)`), `vote` (Namensauswahl), `chart` (Balkendiagramm), `timer`, `round` und ein `summary()` für den Rückblick – siehe `js/ui/play.js` und das Beispiel „Wahrheit oder Pflicht“.
3. In `js/games/registry.js` eintragen bzw. von `soon` auf `active` stellen.

In `game.json` außerdem möglich (Beispiele in den beiden vorhandenen Spielen):
- `options`: Einstellungen des Spiels (`choice`, `toggle`, `stepper`) – erscheinen automatisch in den Einstellungen und werden als `options` an `createSession` übergeben
- `rulesIf`: Regelsatz, der nur bei eingeschalteter Option (`"duels"`) oder einem bestimmten Wert (`"vote=secret"`) angezeigt wird
- `custom`: welche Kartenlisten man in der App mit eigenen Karten ergänzen kann
- `"adult": true` an einer Kategorie: wird bei „Spicy ausblenden“ versteckt
4. Neue Dateien in `sw.js` eintragen, Versionen erhöhen (siehe unten).

## Bei jeder Änderung

- `APP_VERSION` in `js/version.js` **und** den Cache-Namen in `sw.js` erhöhen (gleiche Nummer).
- Neue Dateien in die Liste in `sw.js` eintragen (der Test prüft das).
- Den Datenbanknamen in `js/db.js` nie ändern.

## Lokal testen

```
node scripts/serve.mjs          → http://127.0.0.1:8080/
npm test              → Logik- und Inhaltstests
node scripts/check-pwa.mjs      → Headless-Edge: Service Worker, Spielablauf, Sprachwechsel, Offline-Start
node scripts/make-icons.mjs     → App-Symbole neu erzeugen
```

## Sicherheit

- **Content Security Policy** per Meta-Tag in `index.html` (GitHub Pages sendet selbst keine): nur eigene Skripte, keine Inline-Skripte, keine externen Quellen. `'unsafe-inline'` gilt nur für Styles (Kartenfarben als `style`-Attribut). Der Browser-Test prüft, dass es keine Verstöße gibt und eingeschleuste Inline-Skripte blockiert werden.
- Alles, was Nutzer eingeben (Namen, eigene Karten), wird vor der Anzeige maskiert.
- Sicherheitskorrekturen immer mit erhöhter Version veröffentlichen (`APP_VERSION` und Cache-Name), damit der Service Worker sie ausliefert.

## Bibliotheken und Datenquellen

Keine. Alle Kartentexte sind eigene Formulierungen. Der Ordner `vendor/` wird nicht benötigt.

## Auf dem iPhone

Bei «Nur für diese Runde» bleiben Namen im Arbeitsspeicher. Nach dem Spiel löscht die Rückkehr zum Hub diese Namen. Die zuvor gespeicherte Liste bleibt getrennt erhalten.

- **Installieren:** Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“.
- **Updates:** App ganz schließen, neu öffnen, unten auf „Neu laden“ tippen.
- **Daten:** Gespeichert werden Sprache, Spielerliste, Einstellungen, eigene und aussortierte Karten – nur auf dem Gerät. Wer das Symbol vom Home-Bildschirm löscht, löscht auch diese Daten.


## Prüfung vor der Veröffentlichung

Auf einem separaten Branch entwickeln, die Versionsnummer in `js/version.js` und den Cache in `sw.js` gemeinsam aktualisieren. Mit Node 24 und `npm test` die Tests einschliesslich Cache-Trennung ausführen. GitHub Actions prüft zusätzlich den Browserstart. Nach erfolgreichen Tests den geprüften Stand nach `main` übernehmen. Für eine Rückkehr zu einer früheren Fassung einen Gegencommit mit neuer Cache-Version verwenden.
