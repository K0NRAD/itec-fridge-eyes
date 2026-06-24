/**
 * Steuert den automatischen Animations-Zyklus, wenn kein Tracking aktiv ist.
 *
 * Phase 1 (Sweep): Augen pendeln sinusförmig links/rechts.
 * Phase 2 (Schlaf): Augen schließen sich (bestehende Schlafanimation).
 *
 * Der Zyklus wiederholt sich, bis deactivate() aufgerufen wird.
 * Durch Dependency Injection bleiben Renderer und GazeController unbekannt –
 * Zustandswechsel werden über Callbacks gemeldet (Observer-Prinzip).
 */
export class AutoAnimationController {
  /**
   * @param {{ gazeDurationMs: number, sleepDurationMs: number, sweepPeriodMs: number }} config
   * @param {{ onSweep?: () => void, onSleep?: () => void }} callbacks
   */
  constructor(
    { gazeDurationMs, sleepDurationMs, sweepPeriodMs },
    { onSweep = () => {}, onSleep = () => {} } = {},
  ) {
    this._gazeDurationMs  = gazeDurationMs;
    this._sleepDurationMs = sleepDurationMs;
    this._sweepPeriodMs   = sweepPeriodMs;
    this._onSweep = onSweep;
    this._onSleep = onSleep;
    this._active  = false;
    this._phase   = 'sweep';
    this._elapsed = 0;
    this._timer   = null;
  }

  /** Gibt an, ob die automatische Animation gerade läuft. */
  get isActive() {
    return this._active;
  }

  /** Startet den Zyklus mit der Sweep-Phase. */
  activate() {
    if (this._active) return;
    this._active = true;
    this._startSweep();
  }

  /** Stoppt den Zyklus sofort und löscht ausstehende Timer. */
  deactivate() {
    this._active = false;
    clearTimeout(this._timer);
    this._timer = null;
  }

  /**
   * Muss jeden Frame aufgerufen werden.
   * Gibt während der Sweep-Phase ein TrackingReading zurück,
   * das direkt an GazeController.setTarget() übergeben werden kann.
   * In der Schlaf-Phase wird null zurückgegeben.
   *
   * @param {number} deltaMs
   * @returns {{ present: true, x: number, y: number } | null}
   */
  update(deltaMs) {
    if (!this._active || this._phase !== 'sweep') return null;
    this._elapsed += deltaMs;
    // Sinusförmige Bewegung: 0 = ganz links, 1 = ganz rechts
    const x = 0.5 + 0.5 * Math.sin((this._elapsed / this._sweepPeriodMs) * Math.PI * 2);
    return { present: true, x, y: 0.5 };
  }

  _startSweep() {
    this._phase   = 'sweep';
    this._elapsed = 0;
    this._onSweep();
    this._timer = setTimeout(() => {
      if (this._active) this._startSleep();
    }, this._gazeDurationMs);
  }

  _startSleep() {
    this._phase = 'sleep';
    this._onSleep();
    this._timer = setTimeout(() => {
      if (this._active) this._startSweep();
    }, this._sleepDurationMs);
  }
}
