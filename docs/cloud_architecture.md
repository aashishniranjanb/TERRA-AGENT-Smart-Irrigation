# ☁️ Cloud Architecture (AWS)

TERRA-AGENT uses a hybrid edge-cloud architecture for scalable and reliable irrigation control.

---

## High-Level Flow (AWS)

```mermaid
flowchart LR

A[ESP32 Edge Node] -->|MQTT| B[AWS IoT Core]
B --> C[IoT Rule Engine]

C --> D[Lambda: Data Processor]
C --> E[Lambda: AI Agent]

D --> F[DynamoDB]
E --> F

F --> G[S3 Storage]

E --> H[Command Generator]
H --> B

E --> I[SNS Alerts]

F --> J[EC2 Dashboard]
```

---

## Component Breakdown

### 1. AWS IoT Core

* **Role**: Secure device connection and MQTT broker.
* **Implementation**: Thing certificates and the `esp32/terra/data` topic.

### 2. IoT Rule Engine

* **Role**: Routes MQTT payloads to the appropriate backend services.
* **Action**: Triggers AWS Lambda and stores raw telemetry data.

### 3. AWS Lambda Functions (The Cloud Brain)

* **Data Processor**: Validates and transforms incoming sensor JSON into a queryable format.
* **AI Agent**: Implements the cloud-side POMDP logic and belief aggregation.

### 4. DynamoDB & S3

* **DynamoDB**: Stores the latest node state, historical decisions, and human-readable explanations.
* **S3**: Long-term storage for analytics and model weight updates.

### 5. SNS & EC2 Dashboard

* **SNS**: Sends real-time notifications to farmers (e.g., "Soil dry - Irrigation started").
* **EC2 (Streamlit)**: Hosts a real-time analytics dashboard for moisture trends and agent performance metrics.

---

**Key Feature**: Unlike traditional IoT platforms that are purely reactive, this cloud layer integrates an active **AI Agent** that performs decision-making instead of simple threshold logic.
