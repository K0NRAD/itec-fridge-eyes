import { clamp, lerp } from "./utils.js";

/**
 * Übersetzt normalisierte Tracking-Readings in eine geglättete
 * Blickrichtung und gibt diese an den Renderer weiter.
 *
 * Verantwortlichkeit (SRP): Abbildung von Personenposition auf Blick
 * inklusive zeitlicher Glättung. Kennt die konkrete Sensorik nicht.
 */
export class GazeController {
  /**
   * @param {import("./EyeRenderer.js").EyeRenderer} renderer
   * @param {number} smoothing  Glättungsfaktor [0, 1].
   */
  constructor(renderer, smoothing) {
    this._renderer = renderer;
    this._smoothing = smoothing;
    this._target = { x: 0, y: 0 };
    this._current = { x: 0, y: 0 };
  }

  get current() {
    return { ...this._current };
  }

  /** Setzt das Blickziel aus einem Reading (x, y normalisiert [0, 1]). */
  setTarget(reading) {
    // [0, 1] -> [-1, 1]; (0.5, 0.5) entspricht dem Blick geradeaus.
    this._target.x = clamp((reading.x - 0.5) * 2, -1, 1);
    this._target.y = clamp((reading.y - 0.5) * 2, -1, 1);
  }

  /** Führt den Blick einen Schritt Richtung Ziel und zeichnet ihn. */
  update() {
    this._current.x = lerp(this._current.x, this._target.x, this._smoothing);
    this._current.y = lerp(this._current.y, this._target.y, this._smoothing);
    this._renderer.setGaze(this._current.x, this._current.y);
  }

  /** Zentriert das Blickziel (z. B. beim Einschlafen). */
  centre() {
    this._target.x = 0;
    this._target.y = 0;
  }
}
