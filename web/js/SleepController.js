/**
 * Verwaltet den Schlaf-/Wachzustand auf Basis von Aktivität.
 *
 * Verantwortlichkeit (SRP): ausschließlich die Zustandslogik
 * "wach vs. schlafend". Sie kennt weder die Sensorik noch die Darstellung,
 * sondern meldet Zustandswechsel über Callbacks (Observer-Prinzip).
 */
export class SleepController {
  /**
   * @param {number} timeoutMs  Inaktivität bis zum Einschlafen.
   * @param {object} callbacks
   * @param {() => void} [callbacks.onSleep]
   * @param {() => void} [callbacks.onWake]
   */
  constructor(timeoutMs, { onSleep = () => {}, onWake = () => {} } = {}) {
    this._timeoutMs = timeoutMs;
    this._onSleep = onSleep;
    this._onWake = onWake;
    this._sleeping = false;
    this._timer = null;
  }

  get isSleeping() {
    return this._sleeping;
  }

  /** Meldet Aktivität: weckt bei Bedarf und verschiebt das Einschlafen. */
  registerActivity() {
    if (this._sleeping) {
      this._wake();
    }
    this._resetTimer();
  }

  /** Stoppt den internen Timer. */
  dispose() {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  _resetTimer() {
    if (this._timer) {
      clearTimeout(this._timer);
    }
    this._timer = setTimeout(() => this._sleep(), this._timeoutMs);
  }

  _sleep() {
    if (this._sleeping) {
      return;
    }
    this._sleeping = true;
    this._onSleep();
  }

  _wake() {
    this._sleeping = false;
    this._onWake();
  }
}
