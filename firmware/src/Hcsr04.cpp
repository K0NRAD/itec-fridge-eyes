#include "Hcsr04.h"

Hcsr04::Hcsr04(uint8_t trigPin, uint8_t echoPin)
    : _trigPin(trigPin), _echoPin(echoPin) {}

void Hcsr04::begin() {
  pinMode(_trigPin, OUTPUT);
  pinMode(_echoPin, INPUT);
  digitalWrite(_trigPin, LOW);
}

float Hcsr04::measureCm(uint32_t timeoutUs) {
  digitalWrite(_trigPin, LOW);
  delayMicroseconds(3);
  digitalWrite(_trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(_trigPin, LOW);

  const uint32_t durationUs = pulseIn(_echoPin, HIGH, timeoutUs);
  if (durationUs == 0) {
    return -1.0f;
  }
  return (durationUs * SOUND_SPEED_CM_PER_US) / 2.0f;
}
