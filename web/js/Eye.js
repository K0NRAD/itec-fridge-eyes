import { clamp, lerp } from "./utils.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Stellt ein einzelnes, realistisch wirkendes Auge als SVG dar:
 * mandelförmige Lidöffnung, strukturierte Iris mit Limbalring und
 * Fasern, Glanzlichter sowie weich schließende Lider mit Lidschatten.
 *
 * Verantwortlichkeit (SRP): ausschließlich Aufbau und Aktualisierung
 * der grafischen Elemente eines Auges. Kennt keine Sensorik und keine
 * Anwendungslogik.
 */
export class Eye {
  /**
   * @param {object} geometry  Geometrie aus der Konfiguration.
   * @param {{x:number,y:number}} center  Mittelpunkt im viewBox.
   * @param {object} colors  Farbpalette.
   * @param {string} idPrefix  Eindeutiges Präfix für interne IDs.
   */
  constructor(geometry, center, colors, idPrefix) {
    this.geometry = geometry;
    this.center = center;
    this.colors = colors;
    this.idPrefix = idPrefix;

    this.node = this._build();
  }

  /** Setzt die Blickrichtung. x und y im Bereich [-1, 1]. */
  setGaze(x, y) {
    const offsetX = clamp(x, -1, 1) * this.geometry.maxOffsetX;
    const offsetY = clamp(y, -1, 1) * this.geometry.maxOffsetY;
    const cx = this.center.x + offsetX;
    const cy = this.center.y + offsetY;
    this.iris.setAttribute("transform", `translate(${cx} ${cy})`);
  }

  /** Setzt die Lidöffnung. 0 = vollständig geschlossen, 1 = offen. */
  setOpenness(openness) {
    const open = clamp(openness, 0, 1);
    const { lidRise, lidDrop } = this.geometry;
    const top = this.center.y - lidRise;
    const bottom = this.center.y + lidDrop;
    // Lider treffen sich leicht unterhalb der Mitte – das Oberlid legt
    // den größeren Weg zurück, wie beim menschlichen Auge.
    const meetY = this.center.y + lidDrop * 0.22;
    const pad = 30;

    const topLidBottom = lerp(top, meetY, 1 - open);
    this._setRect(this.topLid, top - pad, topLidBottom - (top - pad));
    this._setRect(this.lidCrease, topLidBottom - 7, 7);

    const bottomLidTop = lerp(bottom, meetY, 1 - open);
    this._setRect(this.bottomLid, bottomLidTop, bottom + pad - bottomLidTop);
  }

  _build() {
    const clipId = `${this.idPrefix}-clip`;
    const group = this._createElement("g");
    group.appendChild(this._buildClipPath(clipId));

    const clipped = this._createElement("g", {
      "clip-path": `url(#${clipId})`,
    });
    clipped.appendChild(this._buildSclera());
    clipped.appendChild(this._buildScleraShadow());
    this.iris = this._buildIris();
    clipped.appendChild(this.iris);

    this.topLid = this._buildLid();
    this.lidCrease = this._buildLid(this.colors.lidShadow);
    this.bottomLid = this._buildLid();
    clipped.appendChild(this.topLid);
    clipped.appendChild(this.lidCrease);
    clipped.appendChild(this.bottomLid);

    group.appendChild(clipped);
    // Deckt die antialiaste Clip-Kante ab und gibt dem Auge eine saubere Kontur.
    group.appendChild(this._buildRimMask());
    return group;
  }

  /** Hintergrundfarbene Linie auf der Augenkontur als Kantenmaske. */
  _buildRimMask() {
    return this._createElement("path", {
      d: this._almondPath(),
      fill: "none",
      stroke: this.colors.background,
      "stroke-width": 4,
    });
  }

  /** Mandelförmiger Pfad der Augenöffnung. */
  _almondPath() {
    const { halfWidth, lidRise, lidDrop } = this.geometry;
    const { x, y } = this.center;
    const left = x - halfWidth;
    const right = x + halfWidth;
    const ctrl = halfWidth * 0.55;
    return [
      `M ${left} ${y}`,
      `C ${x - ctrl} ${y - lidRise} ${x + ctrl} ${y - lidRise} ${right} ${y}`,
      `C ${x + ctrl} ${y + lidDrop} ${x - ctrl} ${y + lidDrop} ${left} ${y}`,
      "Z",
    ].join(" ");
  }

  _buildClipPath(clipId) {
    const clip = this._createElement("clipPath", { id: clipId });
    clip.appendChild(this._createElement("path", { d: this._almondPath() }));
    return clip;
  }

  _buildSclera() {
    return this._createElement("path", {
      d: this._almondPath(),
      fill: "url(#sclera-gradient)",
    });
  }

  /** Weicher Schatten des Oberlids auf dem Augapfel. */
  _buildScleraShadow() {
    const { halfWidth, lidRise } = this.geometry;
    return this._createElement("rect", {
      x: this.center.x - halfWidth,
      y: this.center.y - lidRise,
      width: halfWidth * 2,
      height: lidRise,
      fill: "url(#sclera-shadow-gradient)",
    });
  }

  _buildIris() {
    const { irisRadius, pupilRadius } = this.geometry;
    const group = this._createElement("g");
    group.setAttribute(
      "transform",
      `translate(${this.center.x} ${this.center.y})`
    );

    group.appendChild(
      this._createElement("circle", {
        r: irisRadius,
        fill: "url(#iris-gradient)",
      })
    );
    group.appendChild(this._buildStriations());
    // Dunkler Limbalring am Rand der Iris.
    group.appendChild(
      this._createElement("circle", {
        r: irisRadius - 4,
        fill: "none",
        stroke: this.colors.limbal,
        "stroke-width": 9,
        "stroke-opacity": 0.7,
      })
    );
    group.appendChild(
      this._createElement("circle", {
        r: pupilRadius,
        fill: "url(#pupil-gradient)",
      })
    );
    this._appendCatchlights(group);
    return group;
  }

  /** Radiale Fasern der Iris für eine realistische Textur. */
  _buildStriations() {
    const { irisRadius, pupilRadius, striationCount } = this.geometry;
    const group = this._createElement("g");
    const innerRadius = pupilRadius * 1.05;
    for (let index = 0; index < striationCount; index += 1) {
      const angle = (index / striationCount) * Math.PI * 2;
      const outerRadius = irisRadius * (0.82 + 0.12 * Math.sin(index * 3.3));
      const isLight = index % 2 === 0;
      group.appendChild(
        this._createElement("line", {
          x1: Math.cos(angle) * innerRadius,
          y1: Math.sin(angle) * innerRadius,
          x2: Math.cos(angle) * outerRadius,
          y2: Math.sin(angle) * outerRadius,
          stroke: isLight ? this.colors.striation : this.colors.limbal,
          "stroke-width": isLight ? 2.2 : 1.6,
          "stroke-opacity": isLight ? 0.22 : 0.18,
          "stroke-linecap": "round",
        })
      );
    }
    return group;
  }

  _appendCatchlights(group) {
    const { irisRadius } = this.geometry;
    group.appendChild(
      this._createElement("circle", {
        cx: -irisRadius * 0.32,
        cy: -irisRadius * 0.36,
        r: irisRadius * 0.26,
        fill: "rgba(255,255,255,0.92)",
      })
    );
    group.appendChild(
      this._createElement("circle", {
        cx: irisRadius * 0.2,
        cy: irisRadius * 0.3,
        r: irisRadius * 0.11,
        fill: "rgba(255,255,255,0.5)",
      })
    );
  }

  _buildLid(fill = this.colors.background) {
    return this._createElement("rect", {
      x: this.center.x - this.geometry.halfWidth - 4,
      y: this.center.y,
      width: this.geometry.halfWidth * 2 + 8,
      height: 0,
      fill,
    });
  }

  _setRect(rect, y, height) {
    rect.setAttribute("y", y);
    rect.setAttribute("height", Math.max(0, height));
  }

  _createElement(tag, attributes = {}) {
    const element = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attributes)) {
      element.setAttribute(key, String(value));
    }
    return element;
  }
}
