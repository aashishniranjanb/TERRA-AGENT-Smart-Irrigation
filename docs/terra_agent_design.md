# TERRA-AGENT Decision Model Design

## Overview
The decision-making system in TERRA-AGENT is designed to minimize water usage while maximizing crop health under resource constraints.

## POMDP-based Approach
Irrigation is modeled as a **Partially Observable Markov Decision Process (POMDP)**.
The agent maintains a "belief" state about the soil moisture and crop water stress based on noisy sensor readings and historical weather data.

## Hybrid Rule + Policy System
While the core decision engine uses a learned policy (Q-policy), a set of safety "Rule Guards" ensure the system never enters a critical state (e.g., wilting point).

## Decision Logic (Action Class)
- **IRRIGATE_NOW**: Immediate irrigation event.
- **DELAY**: Postpone irrigation for a fixed time interval (e.g., 4 hours) due to predicted rain or high energy cost periods.
- **SKIP**: Maintain status quo; conditions are stable.
- **ALERT**: Notify the farmer of critical sensor failure or extreme crop stress.
