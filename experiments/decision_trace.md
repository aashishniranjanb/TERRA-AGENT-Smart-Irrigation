# 🧠 Decision Trace (Proof of Agent Thinking)

Below are example decision traces illustrating the agent's logic in various environmental conditions.

---

## Input State: Rain Impending

* **Soil Moisture**: 0.34
* **Rain Probability**: 0.72
* **CWSI**: 0.45

### Agent Output
* **Action**: `DELAY`
* **Delay Time**: 4 hours

### Explanation
"Rain probability is high (0.72) and soil moisture (0.34) is within an acceptable range. Delaying irrigation by 4 hours allows the system to utilize natural precipitation, avoiding unnecessary water usage."

---

## Input State: Critical Crop Stress

* **Soil Moisture**: 0.22
* **Rain Probability**: 0.10
* **CWSI**: 0.78

### Agent Output
* **Action**: `IRRIGATE_NOW`

### Explanation
"Soil moisture is critically low (0.22) and Crop Water Stress Index (CWSI=0.78) is high. Immediate irrigation is required to preserve crop health, regardless of minor rain probabilities."

---

## Input State: Optimal Conditions

* **Soil Moisture**: 0.42
* **Rain Probability**: 0.05
* **CWSI**: 0.30

### Agent Output
* **Action**: `SKIP`

### Explanation
"Soil moisture (0.42) is optimal and crop stress (0.30) is low. No intervention is necessary. Skipping this cycle to conserve energy and water."

---

### Significance
These traces prove that the agent is not just a threshold switch but a multi-input decision system that optimizes for water efficiency and crop health simultaneously.
