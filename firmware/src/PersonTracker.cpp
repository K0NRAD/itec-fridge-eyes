#include "PersonTracker.h"

PersonTracker::PersonTracker(Hcsr04& left, Hcsr04& right,
                             const TrackingConfig& config)
    : _left(left), _right(right), _config(config) {}

void PersonTracker::begin() {
  _left.begin();
  _right.begin();
  _baselineLeft = _seedBaseline(_left);
  _baselineRight = _seedBaseline(_right);
  _smoothedLeft = _baselineLeft;
  _smoothedRight = _baselineRight;
}

Detection PersonTracker::update() {
  _smoothedLeft = _measureSmoothed(_left, _smoothedLeft);
  delay(SENSOR_GAP_MS);  // Vermeidet Uebersprechen der Sensoren.
  _smoothedRight = _measureSmoothed(_right, _smoothedRight);

  _baselineLeft = _adaptBaseline(_baselineLeft, _smoothedLeft);
  _baselineRight = _adaptBaseline(_baselineRight, _smoothedRight);

  const float activationLeft = _activation(_baselineLeft, _smoothedLeft);
  const float activationRight = _activation(_baselineRight, _smoothedRight);
  return _evaluate(activationLeft, activationRight);
}

float PersonTracker::_seedBaseline(Hcsr04& sensor) {
  float sum = 0.0f;
  for (uint8_t sample = 0; sample < SEED_SAMPLES; ++sample) {
    sum += _effectiveDistance(sensor.measureCm());
    delay(SENSOR_GAP_MS);
  }
  return sum / SEED_SAMPLES;
}

/** Wandelt "kein Echo" in den Maximalabstand (= leer) um. */
float PersonTracker::_effectiveDistance(float raw) const {
  return raw < 0.0f ? _config.maxRangeCm : min(raw, _config.maxRangeCm);
}

float PersonTracker::_measureSmoothed(Hcsr04& sensor, float previous) {
  const float current = _effectiveDistance(sensor.measureCm());
  return previous + (current - previous) * _config.measurementSmoothing;
}

/** Hintergrundlinie schnell anheben (Person weg), langsam absenken. */
float PersonTracker::_adaptBaseline(float baseline, float distance) const {
  const float rate =
      distance > baseline ? _config.baselineUpRate : _config.baselineDownRate;
  return baseline + (distance - baseline) * rate;
}

/** Wie viel naeher als der Hintergrund (>= 0). */
float PersonTracker::_activation(float baseline, float distance) const {
  return constrain(baseline - distance, 0.0f, _config.maxRangeCm);
}

Detection PersonTracker::_evaluate(float activationLeft,
                                   float activationRight) const {
  const float total = activationLeft + activationRight;
  if (total < _config.activationThresholdCm) {
    return {false, 0.5f, 0.5f};
  }
  const float x = activationRight / total;
  const float nearest = min(_smoothedLeft, _smoothedRight);
  const float y =
      _mapClamp(nearest, _config.nearCm, _config.farCm, 0.62f, 0.45f);
  return {true, x, y};
}

float PersonTracker::_mapClamp(float value, float inMin, float inMax,
                               float outMin, float outMax) {
  if (inMax == inMin) {
    return outMin;
  }
  const float normalized = (value - inMin) / (inMax - inMin);
  return constrain(outMin + normalized * (outMax - outMin),
                   min(outMin, outMax), max(outMin, outMax));
}
