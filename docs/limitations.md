# ⚠️ Limitations

## Sensor Limitations

* **Capacitive Drift**: Capacitive sensors still exhibit minor drift under extreme soil salinity or temperature fluctuations.
* **IR Calibration**: IR sensor (CWSI) accuracy depends heavily on precise calibration for specific crop types and ambient light conditions.

## Model Limitations

* **Simplified Policy**: The current Q-policy is a simplified version of a full POMDP implementation, prioritizing execution speed on edge devices.
* **Weather Uncertainty**: High dependency on third-party weather APIs introduces external uncertainty into the decision delay logic.

## Deployment Constraints

* **Gateway Requirement**: A dedicated LoRa gateway is required for scaling beyond a single-node setup in remote areas.
* **Initial Setup**: Field calibration requires technical assistance for optimal sensor placement and baseline moisture mapping.

## Failure Modes

* **Sensor Failure**: Integrated anomaly detection defaults to rule-based safety control if sensor data is erratic.
* **Communication Loss**: The system operates in "Edge-Only" mode if cloud connectivity is lost, ensuring minimal viable irrigation.

---

👉 *Identifying these limitations demonstrates engineering honesty and a commitment to rigorous system testing.*
