# 🌱 TERRA-AGENT

### Low-Power Explainable AI for Precision Irrigation

![Python](https://img.shields.io/badge/Python-3.10-blue)
![IoT](https://img.shields.io/badge/IoT-ESP32-green)
![AWS](https://img.shields.io/badge/Cloud-AWS-orange)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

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

### High-Level Flow

```mermaid
flowchart LR
A[Soil + Weather Sensors] --> B[ESP32 Edge Node]
B -->|Event-based Data| C[Edge AI Agent]
C --> D[Decision Engine]
D -->|Irrigate / Delay / Skip| E[Relay Control Pump]
B -->|LoRa / WiFi| F[AWS IoT Core]
F --> G[Lambda AI Agent]
G --> H[DynamoDB]
G --> I[SNS Alerts]
C -->|Offline Mode| D
```

### Detailed Structure

See [docs/system_overview.md](docs/system_overview.md) for the complete engineering architecture.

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

```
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
