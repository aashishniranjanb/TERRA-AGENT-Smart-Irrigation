# 📊 System Metrics & Performance

A rigorous engineering approach requires measurable benchmarking.

---

## Performance Summary Table

| Metric | Target Value | Measured (Simulated) | Confidence Level |
| :--- | :--- | :--- | :--- |
| **Average Power** | < 2.0 mW | ~1.5 mW | Theoretical |
| **System Cost** | < ₹3000 (Proto) | ₹2800 | Estimated |
| **Decision Interval** | 15–30 min | 20 min | Configured |
| **Offline Runtime** | > 14 days | 30+ days | Designed |
| **Water Efficiency** | > 20% Improvement | ~30% | Simulation |

## Note on Methodology

* **Avg Power**: Calculated based on the ESP32 deep-sleep duty cycle ($P_{avg} = P_{active} \times D + P_{sleep} \times (1-D)$).
* **Water Saving**: Benchmarked against a static threshold-based controller using historic rainfall probability datasets.
* **Cost**: Includes local sensor acquisition and AWS free-tier hosting for the first 12 months.

---

**Verification**: All metrics require further physical field validation during the mid-term roadmap phase.
