/**
 * Zentrale Konfiguration der Anwendung.
 * Alle einstellbaren Parameter sind hier gebündelt (Single Source of Truth).
 */
export const config = Object.freeze({
  /** Inaktivität in Millisekunden, nach der die Augen einschlafen. */
  sleepTimeoutMs: 8000,

  /** Glättung des Blicks: 0 = keine Bewegung, 1 = sofortiges Springen. */
  gazeSmoothing: 0.12,

  /** Geometrie eines einzelnen Auges (in SVG-Koordinaten des viewBox). */
  eye: Object.freeze({
    /** Halbe Breite der mandelförmigen Augenöffnung. */
    halfWidth: 188,
    /** Wie weit das obere Lid über die Mittellinie reicht. */
    lidRise: 150,
    /** Wie weit das untere Lid unter die Mittellinie reicht. */
    lidDrop: 138,
    irisRadius: 98,
    pupilRadius: 42,
    /** Anzahl der Irisfasern (Striationen) für die Textur. */
    striationCount: 30,
    /** Maximale Auslenkung der Iris aus der Mitte. */
    maxOffsetX: 66,
    maxOffsetY: 42,
  }),

  /** Mittelpunkte der beiden Augen im viewBox (1200 x 600). */
  layout: Object.freeze({
    leftCenter: Object.freeze({ x: 378, y: 300 }),
    rightCenter: Object.freeze({ x: 822, y: 300 }),
  }),

  /** Schlafverhalten der Lider. */
  sleep: Object.freeze({
    /** Lid-Öffnung im Schlaf (0 = zu, 1 = offen). */
    baseOpenness: 0.03,
    /** Amplitude der Atembewegung der Lider. */
    breathAmplitude: 0.02,
    /** Geschwindigkeit der Atembewegung. */
    breathSpeed: 0.0016,
    /** Vertikales Wiegen des Augenpaars im Schlaf (SVG-Einheiten). */
    swayAmount: 10,
  }),

  /** Blinzeln im Wachzustand. */
  blink: Object.freeze({
    minIntervalMs: 2800,
    maxIntervalMs: 6500,
    durationMs: 140,
  }),

  /** Autonomer Animationszyklus bei Inaktivität (kein Tracking). */
  autonomous: Object.freeze({
    /** Dauer der Links-Rechts-Sweep-Phase in Millisekunden. */
    gazeDurationMs: 30_000,
    /** Dauer der Schlaf-Phase in Millisekunden. */
    sleepDurationMs: 15_000,
    /** Dauer eines vollständigen Links-Rechts-Zyklus (sinusförmig). */
    sweepPeriodMs: 8_000,
  }),

  /** Farben. */
  colors: Object.freeze({
    background: "#070b12",
    /** Sklera (Augenweiß): leicht bläulich, nicht reinweiß. */
    sclera: "#f4f8ff",
    scleraEdge: "#c3d2e3",
    /** Schatten des Oberlids auf dem Augapfel. */
    scleraShadow: "#2c4861",
    /** Iris von innen nach außen. */
    irisCenter: "#bef4ff",
    irisMid: "#46c4ec",
    irisEdge: "#176f98",
    /** Dunkler Limbalring am Irisrand. */
    limbal: "#0a2c3d",
    /** Farbe der Irisfasern. */
    striation: "#d4f4ff",
    pupil: "#04101a",
    pupilEdge: "#0a1f2e",
    /** Weiche Lidschattenlinie. */
    lidShadow: "rgba(5,13,24,0.55)",
  }),
});
