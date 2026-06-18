#pragma once

#include <Arduino.h>
#include <WebSocketsServer.h>
#include <WiFi.h>

#include "PersonTracker.h"

/**
 * Verbindet das WLAN und stellt einen WebSocket-Server bereit, ueber den
 * Erkennungsdaten als JSON an alle verbundenen Clients gesendet werden.
 *
 * Verantwortlichkeit (SRP): nur Netzwerk und Datenuebertragung. Die
 * Erkennung selbst kennt diese Klasse nicht.
 *
 * Gesendetes Format (kompatibel zur WebSocketTrackingSource der App):
 *   { "present": true, "x": 0.42, "y": 0.50 }
 */
class GazeServer {
 public:
  explicit GazeServer(uint16_t port);

  void begin(const char* ssid, const char* password);

  /** Muss regelmaessig in loop() aufgerufen werden. */
  void loop();

  void broadcast(const Detection& detection);

 private:
  void _connectWifi(const char* ssid, const char* password);

  WebSocketsServer _webSocket;
};
