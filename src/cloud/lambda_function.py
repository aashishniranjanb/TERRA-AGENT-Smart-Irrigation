def lambda_handler(event, context):
    """
    AWS Lambda Agent logic for TERRA-AGENT.
    Decision logic for cloud-assisted irrigation control.
    """
    data = event['data']
    
    soil = data['soil']
    rain = data['rain']
    cwsi = data['cwsi']

    if soil < 0.2:
        return {"action": "IRRIGATE_NOW", "reason": "Soil too dry"}
    elif rain > 0.6:
        return {"action": "DELAY", "reason": "High rain probability"}
    else:
        return {"action": "SKIP", "reason": "Stable conditions"}
