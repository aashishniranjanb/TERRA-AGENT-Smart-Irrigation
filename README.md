# 🌱 TERRA-AGENT

### Low-Power Explainable AI for Precision Irrigation

![Python](https://img.shields.io/badge/Python-3.10-blue)
![IoT](https://img.shields.io/badge/IoT-ESP32-green)
![AWS](https://img.shields.io/badge/Cloud-AWS-orange)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🚀 System Identity (Defining TERRA-AGENT)

To understand this project, it is essential to distinguish it from standard automated irrigation:

| ❌ What it is NOT | ✅ What it IS |
| :--- | :--- |
| Simple IoT irrigation | **Decision-making AI system** for agriculture |
| Sensor + Cloud relay | **Reasoning-based** edge intelligence |
| Static threshold control | **Explainable AI Agent** with predictive logic |

---

## 🧩 How It Works (Quick View)

1. **Perception**: Sensors collect high-fidelity environmental data.
2. **Edge Processing**: ESP32 AI Agent computes the localized farm state.
3. **Decision Engine**: Agent selects optimal action (`Irrigate`, `Delay`, or `Skip`).
4. **Cloud Layer**: AWS IoT Core optimizes and logs decisions for long-term health.
5. **Explainability**: System generates human-readable reasoning for every action.

## ⚡ Quick Start

```bash
# Clone the repository
git clone https://github.com/aashishniranjanb/TERRA-AGENT-Smart-Irrigation.git

# Install dependencies
cd TERRA-AGENT-Smart-Irrigation
pip install -r requirements.txt

# Run simulation
python src/simulation/demo_run.py
```

---

## 🚨 Problem

Most irrigation systems are **reactive**, **power-intensive**, and **non-explainable**. This leads to:

- Significant water wastage due to threshold-based on/off logic.
- High operational costs for power and internet.
- Low farmer trust in automated systems.

## 💡 Solution

TERRA-AGENT introduces a decision-based AI system that:

- **Models Irrigation as a POMDP**: Handles partial observability of soil dynamics.
- **Event-Driven Sensing**: Achieves ultra-low power (<2% duty cycle).
- **Supports Offline Operation**: Intelligent edge fallback for intermittent connectivity.
- **Explainable AI (XAI)**: Generates human-readable explanations for every decision.

![System Prototype](assets/system_photo.jpeg)
*Actual hardware prototype showing ESP32 controller and sensor array.*

---

## 🧠 Key Innovation: Temporal Decision-Making

Unlike traditional systems that are just ON/OFF, TERRA-AGENT can decide **WHEN** to irrigate.

- **Example**: *"Delay irrigation by 4 hours due to high rainfall probability."*

## ⚙️ System Architecture

### Final System Flow

```mermaid
flowchart TD

A[Sensors] --> B[ESP32 Edge AI]

B --> C[Perception]
C --> D[Belief Update]
D --> E[Decision Engine]

E --> F[Relay Pump]

B -->|Event Data| G[AWS IoT Core]
G --> H[Lambda Agent]
H --> I[DynamoDB]
H --> J[SNS Alerts]
I --> K[Dashboard]
```

### What Makes TERRA-AGENT Different?

| Feature | Normal IoT Systems | TERRA-AGENT |
| :--- | :--- | :--- |
| **Input** | Soil Moisture Only | Soil + Plant + Weather |
| **Logic** | Static Threshold | Decision Agent (POMDP) |
| **Action** | Binary (ON/OFF) | 4 Discrete Actions |
| **Intelligence** | None | Real-time Reasoning |
| **Offline** | No | Yes (Autonomous Edge) |
| **Explanation** | No | Yes (Human-Readable) |

### Layer-by-Layer Architecture

- **🟢 Layer 1 — Sensing (Field)**: FDR Soil, Temp/Humidity, IR (Crop Stress), and Rain sensors.
- **🟢 Layer 2 — Edge (ESP32 Brain)**: Perception, Belief Update (Kalman), and Decision Engine.
- **🟢 Layer 3 — Decision Engine**: Input farm state → Output action (Irrigate, Delay, Skip, Alert).
- **🟢 Layer 4 — Actuation**: Direct relay control for pump precision.
- **🟢 Layer 5 — Communication**: Low-power LoRa/MQTT event-driven transmission.
- **🟢 Layer 6 — Cloud (AWS)**: IoT Core, Lambda Agent, DynamoDB storage, and SNS Alerts.
- **🟢 Layer 7 — Dashboard**: Visualization of moisture trends and agent explanations.

---

## 🧪 Quick Demo

To see TERRA-AGENT in action without a full hardware setup, you can run the localized terminal simulation.

![Terminal Demo](assets/demo.png)

---

## 🔬 Simulation & Evaluation

### Run Simulation

```bash
python src/simulation/demo_run.py
```

### Performance Comparison

![Irrigation Strategy Comparison](assets/comparison_graph.png)
*TERRA-AGENT (Green) demonstrates more stable moisture levels compared to reactive threshold systems (Red).*

---

## 🔬 Engineering Depth

- **Low Power**: $P_{avg} \approx 1.5 \text{ mW}$ (See [Power Analysis](docs/power_analysis.md)).
- **Explainability**: Decision logic uses `explain.py` for transparent reasoning.
- **Scalability**: AWS Lambda-based agent for multi-node deployments.

---

## 📂 Repository Structure

```text
TERRA-AGENT/
├── docs/           # Technical documentation & Analysis
├── src/            # Core logic (Agent, Edge, Cloud)
├── scripts/        # Asset generation & Utilities
├── experiments/    # Power logs & Test results
└── assets/         # Diagrams & System photos
```

---

## 👨‍💻 Author

**Aashish Niranjan**
*SRM Institute of Science and Technology*

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
