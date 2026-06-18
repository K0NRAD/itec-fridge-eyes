#pragma once

#include <Arduino.h>

/**
 * Treiber fuer einen einzelnen HC-SR04 Ultraschallsensor.
 *
 * Verantwortlichkeit (SRP): ausschliesslich Abstandsmessung. Kennt weder
 * die Erkennungslogik noch die Datenuebertragung.
 */
class Hcsr04 {
 public:
  Hcsr04(uint8_t trigPin, uint8_t echoPin);

  void begin();

  /**
   * Misst die Distanz in Zentimetern.
   * @return Distanz in cm oder -1.0, falls kein Echo empfangen wurde.
   */
  float measureCm(uint32_t timeoutUs = 25000);

 private:
  // Schallgeschwindigkeit ~343 m/s -> 0,0343 cm/us.
  static constexpr float SOUND_SPEED_CM_PER_US = 0.0343f;

  uint8_t _trigPin;
  uint8_t _echoPin;
};
