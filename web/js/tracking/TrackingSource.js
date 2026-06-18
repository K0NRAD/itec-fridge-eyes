/**
 * @typedef {object} TrackingReading
 * @property {boolean} present  Ob aktuell eine Person erkannt wird.
 * @property {number}  x        Horizontale Position, normalisiert [0, 1].
 * @property {number}  y        Vertikale Position, normalisiert [0, 1].
 */

/**
 * Abstrakte Basisklasse (Interface) für jede Quelle von Tracking-Daten.
 *
 * Sie definiert den Vertrag, gegen den die Anwendung programmiert
 * (Dependency Inversion Principle): Wie eine Person erkannt wird –
 * ESP32 mit Ultraschall, ToF-Sensor, Kamera oder Maus – bleibt offen.
 * Jede Implementierung liefert lediglich normalisierte TrackingReadings.
 *
 * Das Liskov-Substitutionsprinzip gilt: Jede Ableitung muss start()/stop()
 * unterstützen und über _emit() gültige Readings veröffentlichen.
 */
export class TrackingSource {
  constructor() {
    if (new.target === TrackingSource) {
      throw new Error("TrackingSource ist abstrakt und nicht instanziierbar.");
    }
    /** @type {Array<(reading: TrackingReading) => void>} */
    this._listeners = [];
  }

  /**
   * Registriert einen Listener für neue Readings.
   * @param {(reading: TrackingReading) => void} callback
   */
  onUpdate(callback) {
    this._listeners.push(callback);
  }

  /** Startet die Datenerfassung. Muss überschrieben werden. */
  start() {
    throw new Error("start() muss von der Ableitung implementiert werden.");
  }

  /** Beendet die Datenerfassung und gibt Ressourcen frei. */
  stop() {}

  /** Eine kurze, menschenlesbare Bezeichnung der Quelle. */
  get name() {
    return "unbekannt";
  }

  /**
   * Veröffentlicht ein Reading an alle Listener.
   * @param {TrackingReading} reading
   * @protected
   */
  _emit(reading) {
    for (const listener of this._listeners) {
      listener(reading);
    }
  }
}
