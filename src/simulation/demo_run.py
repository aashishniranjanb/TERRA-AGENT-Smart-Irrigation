import sys
import os

# Add the project root to sys.path to allow imports from 'src'
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from agent.decision_logic import decision_logic
from agent.explain import generate_explanation

# Simulated sensor values
soil = 0.25
rain = 0.7
cwsi = 0.5

# Run decision logic
action, reason = decision_logic(soil, rain, cwsi)

# Generate and print explanation
print("-" * 30)
print("TERRA-AGENT SIMULATION")
print("-" * 30)
print(f"Input: Soil={soil}, Rain Prob={rain}, CWSI={cwsi}")
print(generate_explanation(action, reason))
print("-" * 30)
