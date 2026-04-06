import boto3
import json

def handle_mqtt_event(event):
    """
    Simulates AWS IoT Core MQTT message processing.
    """
    print(f"MQTT Message Received: {event}")
    return True
