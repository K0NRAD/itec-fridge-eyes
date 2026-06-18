import { TrackingSource } from "./TrackingSource.js";
import { clamp, mapRange } from "../utils.js";

/**
 * Tracking-Quelle für externe Sensoren über WebSocket (z. B. ESP32).
 *
 * Erwartetes Nachrichtenformat (JSON). Es werden zwei Varianten unterstützt,
 * sodass sowohl ortsauflösende Sensoren als auch reine Abstandssensoren
 * angebunden werden können:
 *
 *   1. Positionsbasiert (z. B. ToF-Array, Kamera):
 *      { "present": true, "x": 0.42, "y": 0.5 }
 *
 *   2. Abstandsbasiert (z. B. Ultraschall HC-SR04):
 *      { "distance": 85 }
 *      -> Distanz unter maxDistanceCm gilt als Anwesenheit; der Blick
 *         richtet sich zur Mitte und folgt dem Abstand vertikal.
 *
 * Die Übersetzung der Rohdaten in normalisierte Readings kapselt diese
 * Klasse vollständig. Die übrige Anwendung bleibt davon unberührt.
 */
export class WebSocketTrackingSource extends TrackingSource {
  /**
   * @param {object} options
   * @param {string} options.url  WebSocket-URL des Sensors.
   * @param {number} [options.maxDistanceCm]  Reichweite für Anwesenheit.
   * @param {number} [options.reconnectDelayMs]  Wartezeit vor Reconnect.
   */
  constructor({ url, maxDistanceCm = 200, reconnectDelayMs = 2000 }) {
    super();
    this._url = url;
    this._maxDistanceCm = maxDistanceCm;
    this._reconnectDelayMs = reconnectDelayMs;
    this._socket = null;
    this._reconnectTimer = null;
    this._stopped = false;
  }

  get name() {
    return `WebSocket (${this._url})`;
  }

  start() {
    this._stopped = false;
    this._connect();
  }

  stop() {
    this._stopped = true;
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    if (this._socket) {
      this._socket.close();
      this._socket = null;
    }
  }

  _connect() {
    this._socket = new WebSocket(this._url);
    this._socket.addEventListener("message", (event) =>
      this._handleMessage(event.data)
    );
    this._socket.addEventListener("close", () => this._scheduleReconnect());
    this._socket.addEventListener("error", () => this._socket?.close());
  }

  _scheduleReconnect() {
    if (this._stopped || this._reconnectTimer) {
      return;
    }
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      this._connect();
    }, this._reconnectDelayMs);
  }

  _handleMessage(raw) {
    const reading = this._parse(raw);
    if (reading) {
      this._emit(reading);
    }
  }

  /** @returns {import("./TrackingSource.js").TrackingReading | null} */
  _parse(raw) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }

    if (typeof data.distance === "number") {
      return this._fromDistance(data.distance);
    }
    if (typeof data.x === "number") {
      return {
        present: data.present !== false,
        x: clamp(data.x, 0, 1),
        y: clamp(typeof data.y === "number" ? data.y : 0.5, 0, 1),
      };
    }
    return null;
  }

  _fromDistance(distanceCm) {
    const present = distanceCm > 0 && distanceCm <= this._maxDistanceCm;
    // Nähere Objekte lassen den Blick leicht nach unten/vorn wandern.
    const y = present
      ? clamp(mapRange(distanceCm, 0, this._maxDistanceCm, 0.65, 0.45), 0, 1)
      : 0.5;
    return { present, x: 0.5, y };
  }
}
