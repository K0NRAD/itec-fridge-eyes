#pragma once

#include <Arduino.h>

/**
 * Zentrale Konfiguration der ESP32-Firmware (Single Source of Truth).
 *
 * WLAN-Zugangsdaten bitte vor dem Flashen anpassen.
 */

// ---------------------------------------------------------------------------
// WLAN
// ---------------------------------------------------------------------------
static constexpr char WIFI_SSID[] = "DEIN_WLAN";
static constexpr char WIFI_PASSWORD[] = "DEIN_PASSWORT";

// ---------------------------------------------------------------------------
// WebSocket-Server
// ---------------------------------------------------------------------------
static constexpr uint16_t WS_PORT = 81;
static constexpr uint32_t BROADCAST_INTERVAL_MS = 100;  // 10 Hz

// ---------------------------------------------------------------------------
// Pinbelegung
//
// HINWEIS ZUR HARDWARE:
//   - HC-SR04 wird mit 5 V (VIN/5V) versorgt.
//   - Der ECHO-Pin gibt 5 V aus! Der ESP32 vertraegt an seinen GPIOs nur
//     3,3 V. ECHO daher ueber einen Spannungsteiler anschliessen
//     (z. B. 1 kOhm + 2 kOhm) oder einen Pegelwandler verwenden.
//   - GPIO 34/35 sind reine Eingaenge und ideal fuer ECHO.
// ---------------------------------------------------------------------------
static constexpr uint8_t PIN_LEFT_TRIG = 5;
static constexpr uint8_t PIN_LEFT_ECHO = 34;
static constexpr uint8_t PIN_RIGHT_TRIG = 17;
static constexpr uint8_t PIN_RIGHT_ECHO = 35;

// ---------------------------------------------------------------------------
// Erkennungsparameter
// ---------------------------------------------------------------------------
struct TrackingConfig {
  /** Maximale Reichweite; weiter entfernte Echos gelten als "leer". */
  float maxRangeCm;
  /** Naehester/weitester Abstand fuer die vertikale Blickabbildung. */
  float nearCm;
  float farCm;
  /** Ab dieser Aktivierungssumme gilt eine Person als anwesend. */
  float activationThresholdCm;
  /** Glaettung der Rohmessung (0..1, hoeher = traeger). */
  float measurementSmoothing;
  /** Anpassrate der Hintergrundlinie, wenn der Raum leerer wird. */
  float baselineUpRate;
  /** Anpassrate, wenn etwas naeher kommt (klein = stehende Person bleibt). */
  float baselineDownRate;
};

static constexpr TrackingConfig TRACKING_CONFIG = {
    /* maxRangeCm            */ 250.0f,
    /* nearCm                */ 40.0f,
    /* farCm                 */ 200.0f,
    /* activationThresholdCm */ 25.0f,
    /* measurementSmoothing  */ 0.5f,
    /* baselineUpRate        */ 0.05f,
    /* baselineDownRate      */ 0.0008f,
};
