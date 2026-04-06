#include "config.h"
#include "sensors.h"

void setup() {
  Serial.begin(115200);
}

void loop() {
  int soil = analogRead(34);
  float soil_pct = (soil / 4095.0) * 100.0;
  
  Serial.print("Soil Moisture RAW: ");
  Serial.print(soil);
  Serial.print(" | Percentage: ");
  Serial.println(soil_pct);
  
  delay(5000); // 5-second interval
}
