# Fridge Eyes – ESP32 Sensor-Firmware

Erfasst mit zwei HC-SR04 Ultraschallsensoren **Bewegung und Richtung** einer
Person und sendet normalisierte Positionsdaten per WebSocket an die
Fridge-Eyes-App.

## Funktionsweise

Ein einzelner HC-SR04 misst nur den Abstand geradeaus und kann **keine
Richtung** bestimmen. Daher werden zwei Sensoren nebeneinander, leicht nach
außen gerichtet, eingesetzt:

- Pro Sensor wird eine langsam adaptierende **Hintergrundlinie** (der leere
  Raum) geführt.
- Kommt etwas deutlich näher als dieser Hintergrund, entsteht eine
  **Aktivierung** – so werden Personen erkannt, dauerhaft vorhandene Möbel
  hingegen ausgeblendet.
- Aus dem Verhältnis der beiden Aktivierungen ergibt sich die **Richtung**
  (`x`), aus dem nächstgelegenen Abstand eine leichte vertikale Komponente
  (`y`).

Gesendetes JSON (kompatibel zur `WebSocketTrackingSource` der App):

```json
{ "present": true, "x": 0.42, "y": 0.50 }
```

`x = 0` bedeutet links, `x = 1` rechts, `0.5` mittig.

## Verkabelung

| HC-SR04 | ESP32 |
|---------|-------|
| Links  TRIG | GPIO 5 |
| Links  ECHO | GPIO 34 *(über Spannungsteiler)* |
| Rechts TRIG | GPIO 17 |
| Rechts ECHO | GPIO 35 *(über Spannungsteiler)* |
| VCC (beide) | 5V / VIN |
| GND (beide) | GND |

> **Wichtig:** Der ECHO-Pin liefert 5 V, der ESP32 verträgt an seinen GPIOs
> nur 3,3 V. ECHO daher über einen Spannungsteiler (z. B. 1 kΩ nach Signal,
> 2 kΩ nach GND) oder einen Pegelwandler anschließen. GPIO 34/35 sind reine
> Eingänge und eignen sich ideal für ECHO.

Sensoren ca. 10–20 cm auseinander montieren und leicht (ca. 15–30°) nach
außen kippen, damit sich die Erfassungsbereiche links/rechts überlappen.

## Konfigurieren & Flashen

1. In `src/config.h` die WLAN-Zugangsdaten (`WIFI_SSID`, `WIFI_PASSWORD`)
   eintragen. Bei Bedarf Pins und Erkennungsparameter anpassen.
2. Build und Upload:

   ```bash
   pio run --target upload
   ```

3. Seriellen Monitor öffnen, um die zugewiesene IP-Adresse abzulesen:

   ```bash
   pio device monitor
   ```

   Ausgabe z. B.: `[WiFi] Verbunden. IP: 192.168.0.42`

> Beim Start sollte der Erfassungsbereich kurz frei sein, damit die
> Hintergrundlinie korrekt kalibriert wird.

## Mit der App verbinden

Die Web-App mit Quelle `ws` und der ESP32-IP starten:

```
http://localhost:8000/?source=ws&url=ws://192.168.0.42:81
```

## Parameter (in `src/config.h`)

| Parameter | Bedeutung |
|-----------|-----------|
| `maxRangeCm` | Maximale Reichweite; weiter entfernt = „leer" |
| `activationThresholdCm` | Empfindlichkeit der Anwesenheitserkennung |
| `measurementSmoothing` | Glättung der Rohmessung (höher = träger) |
| `baselineDownRate` | klein halten, damit stehende Personen erkannt bleiben |
| `nearCm` / `farCm` | Abstandsbereich für die vertikale Blickabbildung |
