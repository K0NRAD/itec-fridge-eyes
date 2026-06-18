# Fridge Eyes

Zwei große, freundliche Augen auf dunklem Hintergrund. Sie folgen einer
erkannten Person und gehen bei Inaktivität in den Schlafmodus.

Das Frontend (HTML, CSS, ES-Module) wird von einem schlanken Go-Server
ausgeliefert. Alle Assets sind per `go:embed` direkt in das Binary eingebettet,
sodass die Anwendung als eine einzige, abhängigkeitsfreie ausführbare Datei
gestartet werden kann.

Die Art der Personenerkennung ist bewusst **offen** gehalten: ein externer
ESP32 mit Ultraschallsensor (HC-SR04), ein ToF-Sensor (z. B. VL53L1X) oder
eine Kamera lassen sich anbinden, ohne die App selbst zu ändern. Sie spricht
nur gegen die Abstraktion `TrackingSource`.

## Voraussetzungen

- [Go](https://go.dev/dl/) 1.26.4 oder neuer

## Start

Server bauen und starten:

```bash
go build -o bin/fridge-eyes ./cmd/server
./bin/fridge-eyes
```

Oder direkt ausführen:

```bash
go run ./cmd/server
```

Anschließend im Browser öffnen:

```
http://localhost:8080/
```

Die Lausch-Adresse ist konfigurierbar – per Flag oder Umgebungsvariable
(Standard `:8080`):

```bash
./bin/fridge-eyes -addr :9000
ADDR=:9000 ./bin/fridge-eyes
```

Ein Liveness-Endpunkt steht unter `/healthz` bereit.

Ohne Hardware ist die **Maus** aktiv: Mausbewegung = Person erkannt; bleibt
die Maus stehen, schlafen die Augen nach dem Timeout ein.

Mit der Taste `d` lässt sich ein Debug-Overlay (Quelle, Status, Blick)
ein- und ausblenden.

## Sensor anbinden (WebSocket)

Quelle und URL werden über URL-Parameter gewählt:

```
http://localhost:8080/?source=ws&url=ws://esp32.local:81
```

Der ESP32 sendet JSON-Nachrichten in einer von zwei Varianten:

**1. Positionsbasiert** (ToF-Array, Kamera, mehrere Sensoren):

```json
{ "present": true, "x": 0.42, "y": 0.5 }
```

`x`/`y` sind normalisiert auf `[0, 1]` (links/oben = 0, rechts/unten = 1).

**2. Abstandsbasiert** (einzelner Ultraschall- oder ToF-Sensor):

```json
{ "distance": 85 }
```

`distance` in Zentimetern. Ein Wert unterhalb `maxDistance` (Standard 200 cm,
über `&maxDistance=...` einstellbar) gilt als Anwesenheit.

> Hinweis: Der Go-Server liefert ausschließlich das Frontend aus. Der
> WebSocket-Sensor wird unabhängig davon vom externen Gerät bereitgestellt.

## Konfiguration

Alle Frontend-Parameter (Schlaf-Timeout, Glättung, Geometrie, Farben,
Blinzeln) sind in `web/js/config.js` gebündelt.

## Tests

```bash
go test ./...
```

## Projektstruktur

```
.
├── cmd/server/main.go          Entrypoint: Flags/ENV, Graceful Shutdown
├── internal/server/            HTTP-Handler (FileServer + /healthz)
├── web/                        Eingebettetes Frontend
│   ├── assets.go               go:embed der Assets
│   ├── index.html
│   ├── css/styles.css
│   └── js/                     ES-Module (siehe Tabelle unten)
├── firmware/                   ESP32-Firmware (eigenständig, vom Go-Server
│                               nicht verwendet)
└── .github/workflows/build.yml CI: Build, Test, Release
```

## Frontend-Architektur

| Datei | Verantwortlichkeit |
|-------|--------------------|
| `web/js/main.js` | Einstiegspunkt, Debug-Overlay |
| `web/js/App.js` | Komposition + Render-Schleife |
| `web/js/GazeController.js` | Personenposition → geglätteter Blick |
| `web/js/SleepController.js` | Wach-/Schlaf-Zustandslogik |
| `web/js/EyeRenderer.js` | Augenpaar, Blinzeln, Atmen |
| `web/js/Eye.js` | Darstellung eines einzelnen Auges (SVG) |
| `web/js/tracking/TrackingSource.js` | Abstraktion (Interface) der Sensorik |
| `web/js/tracking/MockTrackingSource.js` | Maus als Sensor-Ersatz |
| `web/js/tracking/WebSocketTrackingSource.js` | Externer Sensor über WebSocket |
| `web/js/tracking/TrackingSourceFactory.js` | Auswahl der konkreten Quelle |

Eine neue Sensorart wird ergänzt, indem `TrackingSource` abgeleitet und die
Implementierung in der Factory registriert wird – ohne Änderung der App.

## CI / Release

Der GitHub-Workflow (`.github/workflows/build.yml`) läuft auf `ubuntu-latest`:

- **Bei Push/Pull-Request auf `main`:** `go vet`, `go test -race` und Build.
- **Bei Push auf `main`:** zusätzlich ermittelt
  [`thenativeweb/get-next-version`](https://github.com/thenativeweb/get-next-version)
  anhand der Conventional Commits die nächste Version. Gibt es eine neue
  Version, wird automatisch das passende Tag (`v*`) gesetzt und ein
  GitHub-Release mit gepacktem Binary (`.tar.gz`) und SHA-256-Prüfsumme
  erstellt.

Die Versionierung erfolgt also vollautomatisch über die Commit-Historie
(`feat:` → Minor, `fix:` → Patch, `feat!:`/`BREAKING CHANGE` → Major). Ein
manuelles Taggen ist nicht erforderlich.
