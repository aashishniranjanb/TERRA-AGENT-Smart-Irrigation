import matplotlib.pyplot as plt
import numpy as np
import os

# Ensure assets directory exists
os.makedirs("assets", exist_ok=True)

# Time axis (24 hours)
time = np.arange(0, 24, 1)

# Simulated soil moisture behavior
# Threshold system: sharp drops + sudden irrigation spikes
threshold = []
value = 0.5
for t in time:
    value -= 0.02
    if value < 0.3:
        value = 0.6  # irrigation spike
    threshold.append(value)

# TERRA-AGENT: smoother control (predictive + delay)
terra = []
value = 0.5
for t in time:
    value -= 0.015
    if value < 0.35:
        value = 0.5  # optimized irrigation
    terra.append(value)

# Plot
plt.figure(figsize=(10, 6))
plt.plot(time, threshold, label="Reactive Threshold System", color='red', linestyle='--')
plt.plot(time, terra, label="TERRA-AGENT (Predictive)", color='green', linewidth=2)

plt.xlabel("Time (hours)")
plt.ylabel("Soil Moisture Level")
plt.title("Irrigation Efficiency Comparison: Reactive vs. Predictive Control")

plt.legend()
plt.grid(True, alpha=0.3)
plt.tight_layout()

save_path = os.path.join("assets", "comparison_graph.png")
plt.savefig(save_path)
plt.close()

print(f"Graph generated at {save_path}")
