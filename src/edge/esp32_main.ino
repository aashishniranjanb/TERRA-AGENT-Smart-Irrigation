#include <WiFi.h>
#include <HTTPClient.h>
#include "config.h"
#include "sensors.h"

void setup() {
  Serial.begin(115200);
  delay(10);
  
  Serial.println("\n--- TERRA-AGENT Field Node ---");
  
  // 1. Connect to WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi: ");
  Serial.print(WIFI_SSID);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n[CONNECTED] IP Address: " + WiFi.localIP().toString());
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    // 2. Read Sensors (FDR Soil Moisture)
    int rawSoil = analogRead(SOIL_PIN);
    float soil_moisture = (rawSoil / 4095.0); // 0.0 - 1.0 scale
    
    // 3. Mock dynamic variables (Rain and Stress) for demonstration
    float rain_prob = 0.15 + (random(0, 10) / 100.0);
    float cwsi = 0.2 + (soil_moisture > 0.6 ? 0.0 : 0.4); 

    // 4. Send Data to FastAPI Digital Twin
    HTTPClient http;
    String serverUrl = "http://localhost:8000/api/live-data"; // REPLACE WITH YOUR SERVER IP (e.g., 192.168.1.XX)
    
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonPayload = "{ \"soil_moisture\": " + String(soil_moisture) + 
                         ", \"rain_prob\": " + String(rain_prob) + 
                         ", \"cwsi\": " + String(cwsi) + " }";

    int httpResponseCode = http.POST(jsonPayload);
    
    Serial.print("[HTTP " + String(httpResponseCode) + "] SENT: ");
    Serial.println(jsonPayload);

    http.end();
  } else {
    Serial.println("[ERROR] WiFi Disconnected");
  }

  delay(5000); // Send data every 5 seconds
}
