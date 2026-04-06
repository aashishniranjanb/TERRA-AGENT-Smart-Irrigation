# ⚙️ Design Decisions (Engineering Rationale)

This document outlines the technical reasoning behind key hardware and software choices made for TERRA-AGENT.

---

## 1. Why Capacitive Sensor over Resistive?
**Decision**: Use Capacitive Soil Moisture Sensors (e.g., v1.2/v2.0).
- **Reasoning**: Resistive sensors degrade quickly (within weeks) due to electrochemical corrosion of the probes. Capacitive sensors measure dielectric property change without direct metal contact, providing long-term stability and easier calibration.

## 2. Why LoRa over WiFi?
**Decision**: Use LoRa (Long Range) for connectivity.
- **Reasoning**: WiFi consumes approximately 240 mA at peak, which is unsustainable for a battery-powered irrigation node. LoRa allows for multi-kilometer range at under 20 mA during transmission, essential for large-scale agricultural deployment.

## 3. Why Hybrid Edge + Cloud?
**Decision**: Implement a distributed intelligence model.
- **Edge**: Handles critical real-time perception and backup decision logic to ensure field operation even during network outages.
- **Cloud**: Performs complex optimization, belief state aggregation across multiple nodes, and long-term trend analysis.

## 4. Why Rule + Policy Agent?
**Decision**: Use a hybrid logic structure.
- **Rules**: Act as a safety "Guard Rail" (e.g., never allow soil moisture below wilting point).
- **Policy**: An adaptive POMDP-based engine that learns from crop yield data and weather variability to optimize water and energy efficiency.

---

### Engineering Impact
By prioritizing these decisions, TERRA-AGENT is not just a hackathon toy but a field-ready systems engineering project.
