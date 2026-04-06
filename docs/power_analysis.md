# Power Analysis

To achieve ultra-low power consumption, TERRA-AGENT utilizes event-driven sensing and deep-sleep nodes.

## Power Consumption Formula

The average power consumption ($P_{avg}$) is calculated as:

$$P_{avg} = P_{active} \times D + P_{sleep} \times (1 - D)$$

Where:
- $P_{active}$: Power during active sensing and transmission (~300 mW)
- $P_{sleep}$: Power during deep sleep (~0.1 mW)
- $D$: Duty cycle (fraction of time the system is active)

## Estimated Values

For a typical system where sensing happens every 30 minutes for 10 seconds:
- $D \approx 0.005$ (0.5% duty cycle)
- $P_{avg} \approx 300 \times 0.005 + 0.1 \times 0.995 \approx 1.5 + 0.1 \approx 1.6 \text{ mW}$

This low power consumption allows for multi-year operation on a single battery with solar harvesting.
