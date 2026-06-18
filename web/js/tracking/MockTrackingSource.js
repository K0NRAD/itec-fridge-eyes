import { TrackingSource } from "./TrackingSource.js";
import { clamp } from "../utils.js";

/**
 * Tracking-Quelle für die Entwicklung ohne Hardware.
 *
 * Die Mausposition simuliert die erkannte Person. Bewegt sich die Maus,
 * gilt eine Person als anwesend; bleibt sie stehen, kommen keine Readings
 * mehr und die Augen schlafen nach dem konfigurierten Timeout ein.
 */
export class MockTrackingSource extends TrackingSource {
  constructor() {
    super();
    this._handlePointerMove = this._handlePointerMove.bind(this);
  }

  get name() {
    return "Mock (Maus)";
  }

  start() {
    window.addEventListener("pointermove", this._handlePointerMove);
  }

  stop() {
    window.removeEventListener("pointermove", this._handlePointerMove);
  }

  _handlePointerMove(event) {
    this._emit({
      present: true,
      x: clamp(event.clientX / window.innerWidth, 0, 1),
      y: clamp(event.clientY / window.innerHeight, 0, 1),
    });
  }
}
