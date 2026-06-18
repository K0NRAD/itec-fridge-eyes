#include <Arduino.h>

#include "GazeServer.h"
#include "Hcsr04.h"
#include "PersonTracker.h"
#include "config.h"

// Komposition der Bausteine (Composition Root).
Hcsr04 leftSensor(PIN_LEFT_TRIG, PIN_LEFT_ECHO);
Hcsr04 rightSensor(PIN_RIGHT_TRIG, PIN_RIGHT_ECHO);
PersonTracker tracker(leftSensor, rightSensor, TRACKING_CONFIG);
GazeServer server(WS_PORT);

static uint32_t lastBroadcast = 0;

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println("\n[Setup] Fridge-Eyes Sensor startet ...");
  Serial.println("[Setup] Bitte den Erfassungsbereich beim Start frei halten.");

  tracker.begin();
  server.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.printf("[Setup] WebSocket bereit auf Port %u.\n", WS_PORT);
}

void loop() {
  server.loop();

  const uint32_t now = millis();
  if (now - lastBroadcast >= BROADCAST_INTERVAL_MS) {
    lastBroadcast = now;
    const Detection detection = tracker.update();
    server.broadcast(detection);
  }
}
