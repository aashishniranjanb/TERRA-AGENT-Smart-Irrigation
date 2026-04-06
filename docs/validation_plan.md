# Validation Plan

## Metrics
- **Irrigation Efficiency**: Ratio of water used vs. crop water requirement.
- **Decision Accuracy**: Percentage of agent decisions matching human expert decisions.
- **Power Efficiency**: Average power consumption in various duty cycle scenarios.
- **Explanation Quality**: Subjective survey of farmers interpreting agent output.

## Test Scenarios
1. **Low Moisture, High Rain Probability**: Verify `DELAY` action.
2. **Critical Low Moisture**: Verify `IRRIGATE_NOW` regardless of rain probability.
3. **High CWSI (Crop Stress)**: Verify `IRRIGATE_NOW` to protect crop health.
4. **Stable Conditions**: Verify `SKIP` action to conserve energy and water.

## Evaluation
Manual review of `experiments/decision_tests.md` results compared to historical baseline data.
