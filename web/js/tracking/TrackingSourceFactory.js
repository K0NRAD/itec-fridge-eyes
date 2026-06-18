import { MockTrackingSource } from "./MockTrackingSource.js";
import { WebSocketTrackingSource } from "./WebSocketTrackingSource.js";

/**
 * Erzeugt die passende Tracking-Quelle anhand der URL-Parameter.
 *
 * Factory Pattern: Die Auswahl der konkreten Implementierung ist an einer
 * Stelle gekapselt. Neue Sensortypen werden hier registriert, ohne dass
 * die Anwendung selbst geändert werden muss (Open/Closed Principle).
 *
 * Beispiele:
 *   index.html                              -> Mock (Maus)
 *   index.html?source=ws&url=ws://esp32.local:81  -> WebSocket
 */
export class TrackingSourceFactory {
  /**
   * @param {URLSearchParams} params
   * @returns {import("./TrackingSource.js").TrackingSource}
   */
  static create(params) {
    const source = params.get("source") ?? "mock";

    switch (source) {
      case "ws":
      case "websocket":
        return new WebSocketTrackingSource({
          url: params.get("url") ?? "ws://localhost:81",
          maxDistanceCm: Number(params.get("maxDistance")) || 200,
        });
      case "mock":
        return new MockTrackingSource();
      default:
        console.warn(`Unbekannte Quelle "${source}", nutze Mock.`);
        return new MockTrackingSource();
    }
  }
}
