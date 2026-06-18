#include "GazeServer.h"

GazeServer::GazeServer(uint16_t port) : _webSocket(port) {}

void GazeServer::begin(const char* ssid, const char* password) {
  _connectWifi(ssid, password);
  _webSocket.begin();
  _webSocket.onEvent([](uint8_t client, WStype_t type, uint8_t*, size_t) {
    if (type == WStype_CONNECTED) {
      Serial.printf("[WS] Client %u verbunden\n", client);
    } else if (type == WStype_DISCONNECTED) {
      Serial.printf("[WS] Client %u getrennt\n", client);
    }
  });
}

void GazeServer::loop() { _webSocket.loop(); }

void GazeServer::broadcast(const Detection& detection) {
  char payload[64];
  snprintf(payload, sizeof(payload),
           "{\"present\":%s,\"x\":%.3f,\"y\":%.3f}",
           detection.present ? "true" : "false", detection.x, detection.y);
  _webSocket.broadcastTXT(payload);
}

void GazeServer::_connectWifi(const char* ssid, const char* password) {
  Serial.printf("[WiFi] Verbinde mit %s ", ssid);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(400);
    Serial.print('.');
  }
  Serial.printf("\n[WiFi] Verbunden. IP: %s\n",
                WiFi.localIP().toString().c_str());
}
