# System Overview

This document describes the high-level architecture of the TERRA-AGENT system.

## Architecture Diagram (Advanced Version)

```mermaid
flowchart TD

subgraph Edge Layer
A1[FDR Soil Sensor]
A2[Temp/Humidity]
A3[IR Sensor (CWSI)]
A4[Rain Sensor]

A1 --> B[ESP32]
A2 --> B
A3 --> B
A4 --> B

B --> C[Perception Module]
C --> D[Kalman Belief Update]
D --> E[Decision Engine]

E --> F[Rule Guard]
E --> G[Q-Policy]

G --> H[Explainer]
H --> I[Relay Control]
end

subgraph Cloud Layer
J[AWS IoT Core] --> K[Lambda Agent]
K --> L[DynamoDB]
K --> M[SNS Alerts]
L --> N[Dashboard]
end

B -->|Event Data| J
K -->|Command| B
```

## Architecture Diagram (Simple Version)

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
H --> J[Streamlit Dashboard]

C -->|Offline Mode| D
```
