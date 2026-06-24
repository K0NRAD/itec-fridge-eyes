import { EyeRenderer } from "./EyeRenderer.js";
import { GazeController } from "./GazeController.js";
import { SleepController } from "./SleepController.js";
import { AutoAnimationController } from "./AutoAnimationController.js";

/**
 * Komposition der Anwendung (Composition Root).
 *
 * Die App verdrahtet die einzelnen, voneinander unabhängigen Bausteine
 * und betreibt die Render-Schleife. Abhängigkeiten werden von außen
 * hereingereicht (Dependency Injection), wodurch jeder Baustein isoliert
 * testbar und austauschbar bleibt.
 */
export class App {
  /**
   * @param {object} dependencies
   * @param {SVGElement} dependencies.svgElement
   * @param {import("./tracking/TrackingSource.js").TrackingSource} dependencies.trackingSource
   * @param {object} dependencies.config
   * @param {(state: object) => void} [dependencies.onStateChange]
   */
  constructor({ svgElement, trackingSource, config, onStateChange = () => {} }) {
    this._trackingSource = trackingSource;
    this._onStateChange = onStateChange;
    this._lastFrameTime = 0;
    this._running = false;
    this._loop = this._loop.bind(this);

    this._renderer = new EyeRenderer(svgElement, config);
    this._gazeController = new GazeController(this._renderer, config.gazeSmoothing);
    this._sleepController = new SleepController(config.sleepTimeoutMs, {
      onSleep: () => this._handleSleep(),
      onWake: () => this._handleWake(),
    });
    this._autonomous = new AutoAnimationController(config.autonomous, {
      onSweep: () => this._handleAutonomousSweep(),
      onSleep: () => this._handleAutonomousSleep(),
    });
  }

  /** Startet Tracking und Render-Schleife. */
  start() {
    this._trackingSource.onUpdate((reading) => this._handleReading(reading));
    this._trackingSource.start();
    this._sleepController.registerActivity();
    this._running = true;
    this._lastFrameTime = performance.now();
    this._publishState();
    requestAnimationFrame(this._loop);
  }

  /** Beendet die Anwendung und gibt Ressourcen frei. */
  stop() {
    this._running = false;
    this._trackingSource.stop();
    this._sleepController.dispose();
    this._autonomous.deactivate();
  }

  _handleReading(reading) {
    if (!reading.present) {
      return;
    }
    this._sleepController.registerActivity();
    this._gazeController.setTarget(reading);
  }

  _handleSleep() {
    this._gazeController.centre();
    this._autonomous.activate();
    this._publishState();
  }

  _handleWake() {
    this._autonomous.deactivate();
    this._renderer.setSleeping(false);
    this._publishState();
  }

  _handleAutonomousSweep() {
    this._renderer.setSleeping(false);
    this._publishState();
  }

  _handleAutonomousSleep() {
    this._gazeController.centre();
    this._renderer.setSleeping(true);
    this._publishState();
  }

  _loop(timestamp) {
    if (!this._running) {
      return;
    }
    const deltaMs = timestamp - this._lastFrameTime;
    this._lastFrameTime = timestamp;

    if (this._autonomous.isActive) {
      const reading = this._autonomous.update(deltaMs);
      if (reading) {
        this._gazeController.setTarget(reading);
      }
    }

    this._gazeController.update();
    this._renderer.update(deltaMs);
    this._publishState();

    requestAnimationFrame(this._loop);
  }

  _publishState() {
    this._onStateChange({
      sourceName: this._trackingSource.name,
      sleeping: this._sleepController.isSleeping,
      gaze: this._gazeController.current,
    });
  }
}
