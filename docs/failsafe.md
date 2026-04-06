# 🛡️ Fail-Safe System Design (Real-World Reliability)

Irrigation systems must be mission-critical; a failure in logic or hardware can lead to crop loss or massive water waste.

---

## Safety Layer: Rule Guard

The agent's policy is always bounded by a deterministic **Rule Guard** that:

* **Prevents Wilting**: Forces irrigation regardless of cloud policy if soil moisture drops below the permanent wilting point.
* **Prevents Over-Irrigation**: Cap the system at field capacity to avoid root rot and nutrient leaching.

## Degradation Modes

TERRA-AGENT is designed to degrade gracefully:

1. **Full System**: Edge nodes and AWS Cloud are synchronized for optimal precision.
2. **Edge-Only Mode**: In case of LoRa/WiFi failure, the ESP32 operates based on local sensor perception.
3. **Rule-Based Fallback**: If the agent's logic encounters an unknown state, it defaults to a safe, time-tested threshold logic.

## Fault Handling

* **Sensor Anomaly Detection**: Logic to identify "stuck" or disconnected sensors via gradient checking.
* **Pump Failure Detection**: Relay feedback loop to verify power status.
* **Communication Timeout**: Automatic local belief updates when the cloud heartbeat is lost.

---

**Guarantee**: The system is designed to always default to a "Safe State" to protect both crops and equipment.
