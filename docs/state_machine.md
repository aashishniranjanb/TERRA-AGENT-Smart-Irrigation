# 🧠 State Machine (System Execution Flow)

To optimize power consumption and ensure reliability, the ESP32 node operates as a structured Finite State Machine (FSM).

---

## The Execution Cycle

```text
(DEEP SLEEP) → WAKE → SENSE → PERCEIVE → DECIDE → ACT → TRANSMIT → (DEEP SLEEP)
```

### 1. SLEEP (98% Duty Cycle)

The node spends the majority of its life in a low-power deep sleep mode to conserve battery (~1.5 mW average).

### 2. WAKE & SENSE

A timed interrupt (RTC) or sensor-driven event wakes the CPU. Initial sensor data is collected (Soil, Temp, CWSI).

### 3. PERCEIVE & DECIDE

Raw data is processed into a belief state. The agent's decision logic determines the next action: `IRRIGATE_NOW`, `DELAY`, or `SKIP`.

### 4. ACT & TRANSMIT

If `IRRIGATE_NOW` is chosen, the relay is triggered. Regardless of action, the decision and sensor state are transmitted via MQTT to the AWS Cloud.

### 5. SLEEP

The system logs the telemetry and returns to deep sleep for the next interval.

---

**Why Use FSM?**: Using a state machine prevents logic racing and ensures that even if a single state fails (e.g., sense error), the system can recover to a "safe sleep" and retry.
