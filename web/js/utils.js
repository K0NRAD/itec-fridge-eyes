/** Kleine, wiederverwendbare mathematische Hilfsfunktionen. */

/** Begrenzt einen Wert auf das Intervall [min, max]. */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Lineare Interpolation zwischen start und end. */
export function lerp(start, end, factor) {
  return start + (end - start) * factor;
}

/** Bildet einen Wert von einem Eingangs- auf ein Ausgangsintervall ab. */
export function mapRange(value, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) {
    return outMin;
  }
  const normalized = (value - inMin) / (inMax - inMin);
  return outMin + normalized * (outMax - outMin);
}
