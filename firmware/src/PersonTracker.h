#pragma once

#include <Arduino.h>

#include "Hcsr04.h"
#include "config.h"

/** Ergebnis einer Erkennung, normalisiert fuer die App. */
struct Detection {
  bool present;  // Person erkannt?
  float x;       // horizontale Richtung [0..1] (0 = links, 1 = rechts)
  float y;       // vertikale Richtung   [0..1] (0 = oben, 1 = unten)
};

/**
 * Ermittelt Anwesenheit und Richtung einer Person aus zwei seitlich
 * versetzten HC-SR04 Sensoren.
 *
 * Prinzip: Pro Sensor wird eine langsam adaptierende Hintergrundlinie
 * (der "leere" Raum) gefuehrt. Kommt etwas deutlich naeher als dieser
 * Hintergrund, entsteht eine Aktivierung. Aus dem Verhaeltnis der beiden
 * Aktivierungen ergibt sich die Richtung; ihre Summe bestimmt die
 * Anwesenheit. So werden bewegte Personen erkannt, ohne dass dauerhaft
 * vorhandene Moebel die Augen wachhalten.
 *
 * Verantwortlichkeit (SRP): nur die Erkennungslogik. Sensorzugriff ist in
 * Hcsr04 gekapselt, die Uebertragung erfolgt an anderer Stelle.
 */
class PersonTracker {
 public:
  PersonTracker(Hcsr04& left, Hcsr04& right, const TrackingConfig& config);

  void begin();

  /** Fuehrt eine Messung beider Sensoren durch und wertet sie aus. */
  Detection update();

 private:
  static constexpr uint32_t SENSOR_GAP_MS = 12;
  static constexpr uint8_t SEED_SAMPLES = 5;

  float _seedBaseline(Hcsr04& sensor);
  float _effectiveDistance(float raw) const;
  float _measureSmoothed(Hcsr04& sensor, float previous);
  float _adaptBaseline(float baseline, float distance) const;
  float _activation(float baseline, float distance) const;
  Detection _evaluate(float activationLeft, float activationRight) const;
  static float _mapClamp(float value, float inMin, float inMax, float outMin,
                         float outMax);

  Hcsr04& _left;
  Hcsr04& _right;
  const TrackingConfig& _config;

  float _baselineLeft = 0.0f;
  float _baselineRight = 0.0f;
  float _smoothedLeft = 0.0f;
  float _smoothedRight = 0.0f;
};
