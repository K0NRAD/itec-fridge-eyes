import { App } from "./App.js";
import { config } from "./config.js";
import { TrackingSourceFactory } from "./tracking/TrackingSourceFactory.js";

/**
 * Einstiegspunkt: erstellt die Tracking-Quelle, startet die App
 * und verbindet das optionale Debug-Overlay.
 */
function bootstrap() {
  const svgElement = document.getElementById("eyes");
  const params = new URLSearchParams(window.location.search);
  const trackingSource = TrackingSourceFactory.create(params);

  const hud = new DebugHud();

  const app = new App({
    svgElement,
    trackingSource,
    config,
    onStateChange: (state) => hud.update(state),
  });

  app.start();
  window.addEventListener("beforeunload", () => app.stop());
}

/** Kapselt das Debug-Overlay (per Taste "d" umschaltbar). */
class DebugHud {
  constructor() {
    this._root = document.getElementById("hud");
    this._sourceEl = document.getElementById("hud-source");
    this._stateEl = document.getElementById("hud-state");
    this._gazeEl = document.getElementById("hud-gaze");

    window.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() === "d") {
        this._root.hidden = !this._root.hidden;
      }
    });
  }

  update(state) {
    if (this._root.hidden) {
      return;
    }
    this._sourceEl.textContent = state.sourceName;
    this._stateEl.textContent = state.sleeping ? "schläft" : "wach";
    this._gazeEl.textContent = `${state.gaze.x.toFixed(2)} / ${state.gaze.y.toFixed(2)}`;
  }
}

bootstrap();
