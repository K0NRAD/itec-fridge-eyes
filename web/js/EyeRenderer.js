import { Eye } from "./Eye.js";
import { clamp, lerp } from "./utils.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Verwaltet das Augenpaar und alle zeitbasierten Animationen
 * (Blinzeln, Atmen im Schlaf, sanftes Öffnen/Schließen der Lider).
 *
 * Verantwortlichkeit (SRP): Darstellung. Die Klasse entscheidet nicht,
 * wohin geblickt wird oder wann geschlafen wird, sondern setzt nur um,
 * was ihr über setGaze() und setSleeping() mitgeteilt wird.
 */
export class EyeRenderer {
  constructor(svgElement, config) {
    this.config = config;
    this._sleeping = false;
    this._currentOpenness = 1;
    this._blinkAmount = 0;
    this._blinkTimeline = null;
    this._nextBlinkAt = 0;
    this._elapsed = 0;

    this._buildDefs(svgElement);

    this._eyesGroup = document.createElementNS(SVG_NS, "g");
    svgElement.appendChild(this._eyesGroup);

    const { eye, layout, colors } = config;
    this._eyes = [
      new Eye(eye, layout.leftCenter, colors, "eye-left"),
      new Eye(eye, layout.rightCenter, colors, "eye-right"),
    ];
    this._eyes.forEach((singleEye) => this._eyesGroup.appendChild(singleEye.node));

    this._scheduleNextBlink();
  }

  /** Blickrichtung beider Augen setzen. x, y im Bereich [-1, 1]. */
  setGaze(x, y) {
    this._eyes.forEach((eye) => eye.setGaze(x, y));
  }

  /** Schaltet zwischen Wach- und Schlafmodus um. */
  setSleeping(sleeping) {
    if (this._sleeping === sleeping) {
      return;
    }
    this._sleeping = sleeping;
    if (!sleeping) {
      this._triggerBlink();
      this._scheduleNextBlink();
    }
  }

  /**
   * Aktualisiert alle Animationen.
   * @param {number} deltaMs  Vergangene Zeit seit dem letzten Frame.
   */
  update(deltaMs) {
    this._elapsed += deltaMs;
    this._updateBlink(deltaMs);

    const targetOpenness = this._sleeping
      ? this._sleepOpenness()
      : 1;
    const effectiveTarget = targetOpenness * (1 - this._blinkAmount);
    this._currentOpenness = lerp(this._currentOpenness, effectiveTarget, 0.25);
    this._eyes.forEach((eye) => eye.setOpenness(this._currentOpenness));

    this._applySway();
  }

  _sleepOpenness() {
    const { baseOpenness, breathAmplitude, breathSpeed } = this.config.sleep;
    const breath = Math.sin(this._elapsed * breathSpeed);
    return clamp(baseOpenness + breath * breathAmplitude, 0, 1);
  }

  _applySway() {
    if (!this._sleeping) {
      this._eyesGroup.removeAttribute("transform");
      return;
    }
    const { swayAmount, breathSpeed } = this.config.sleep;
    const offset = Math.sin(this._elapsed * breathSpeed) * swayAmount;
    this._eyesGroup.setAttribute("transform", `translate(0 ${offset})`);
  }

  _updateBlink(deltaMs) {
    if (this._blinkTimeline) {
      this._advanceBlinkTimeline(deltaMs);
      return;
    }
    if (this._sleeping) {
      return;
    }
    this._nextBlinkAt -= deltaMs;
    if (this._nextBlinkAt <= 0) {
      this._triggerBlink();
      this._scheduleNextBlink();
    }
  }

  _triggerBlink() {
    this._blinkTimeline = { time: 0, duration: this.config.blink.durationMs };
  }

  _advanceBlinkTimeline(deltaMs) {
    const timeline = this._blinkTimeline;
    timeline.time += deltaMs;
    const progress = clamp(timeline.time / timeline.duration, 0, 1);
    // Dreiecksverlauf: schnell schließen, dann wieder öffnen.
    this._blinkAmount = 1 - Math.abs(progress * 2 - 1);
    if (progress >= 1) {
      this._blinkAmount = 0;
      this._blinkTimeline = null;
    }
  }

  _scheduleNextBlink() {
    const { minIntervalMs, maxIntervalMs } = this.config.blink;
    this._nextBlinkAt =
      minIntervalMs + Math.random() * (maxIntervalMs - minIntervalMs);
  }

  _buildDefs(svgElement) {
    const { colors } = this.config;
    const defs = document.createElementNS(SVG_NS, "defs");
    defs.appendChild(this._buildScleraGradient(colors));
    defs.appendChild(this._buildScleraShadowGradient(colors));
    defs.appendChild(this._buildIrisGradient(colors));
    defs.appendChild(this._buildPupilGradient(colors));
    svgElement.appendChild(defs);
  }

  _buildScleraGradient(colors) {
    const gradient = this._createRadialGradient("sclera-gradient", "50%", "42%");
    gradient.appendChild(this._buildStop("0%", colors.sclera));
    gradient.appendChild(this._buildStop("78%", colors.sclera));
    gradient.appendChild(this._buildStop("100%", colors.scleraEdge));
    return gradient;
  }

  _buildScleraShadowGradient(colors) {
    const gradient = document.createElementNS(SVG_NS, "linearGradient");
    gradient.setAttribute("id", "sclera-shadow-gradient");
    gradient.setAttribute("x1", "0");
    gradient.setAttribute("y1", "0");
    gradient.setAttribute("x2", "0");
    gradient.setAttribute("y2", "1");
    gradient.appendChild(this._buildStop("0%", colors.scleraShadow, 0.45));
    gradient.appendChild(this._buildStop("65%", colors.scleraShadow, 0));
    return gradient;
  }

  _buildIrisGradient(colors) {
    const gradient = this._createRadialGradient("iris-gradient", "50%", "50%");
    gradient.appendChild(this._buildStop("0%", colors.irisCenter));
    gradient.appendChild(this._buildStop("45%", colors.irisMid));
    gradient.appendChild(this._buildStop("100%", colors.irisEdge));
    return gradient;
  }

  _buildPupilGradient(colors) {
    const gradient = this._createRadialGradient("pupil-gradient", "50%", "50%");
    gradient.appendChild(this._buildStop("0%", colors.pupil));
    gradient.appendChild(this._buildStop("100%", colors.pupilEdge));
    return gradient;
  }

  _createRadialGradient(id, cx, cy) {
    const gradient = document.createElementNS(SVG_NS, "radialGradient");
    gradient.setAttribute("id", id);
    gradient.setAttribute("cx", cx);
    gradient.setAttribute("cy", cy);
    gradient.setAttribute("r", "65%");
    return gradient;
  }

  _buildStop(offset, color, opacity = 1) {
    const stop = document.createElementNS(SVG_NS, "stop");
    stop.setAttribute("offset", offset);
    stop.setAttribute("stop-color", color);
    stop.setAttribute("stop-opacity", String(opacity));
    return stop;
  }
}
