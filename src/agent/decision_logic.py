from enum import Enum

class Action(Enum):
    IRRIGATE_NOW = 1
    DELAY = 2
    SKIP = 3
    ALERT = 4

def decision_logic(soil_moisture, rain_prob, cwsi):
    if soil_moisture < 0.2:
        return Action.IRRIGATE_NOW, "Soil too dry"

    if rain_prob > 0.6:
        return Action.DELAY, "Rain expected"

    if cwsi > 0.7:
        return Action.IRRIGATE_NOW, "Crop stress high"

    return Action.SKIP, "Conditions stable"
