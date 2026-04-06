# Decision Engine Tests (April 2026)

## Test Run 1 (Cloud Agent)
- **Input**: Soil=0.18, Rain=0.1, CWSI=0.3
- **Action**: `IRRIGATE_NOW`
- **Explantion**: Decision: IRRIGATE_NOW | Reason: Soil too dry
- **Result**: PASSED

## Test Run 2 (Predictive Delay)
- **Input**: Soil=0.25, Rain=0.75, CWSI=0.4
- **Action**: `DELAY`
- **Explantion**: Decision: DELAY | Reason: High rain probability
- **Result**: PASSED

## Test Run 3 (Edge Offline)
- **Input**: Soil=0.35, Rain=0.1, CWSI=0.2
- **Action**: `SKIP`
- **Explantion**: Decision: SKIP | Reason: Stable conditions
- **Result**: PASSED
