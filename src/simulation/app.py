from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import sys
import os
import json

# Add src to path to import agent
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from agent.decision_logic import decision_logic

app = FastAPI(title="TERRA-AGENT Decision API")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SensingStatus(BaseModel):
    soil_moisture: float
    rain_prob: float
    cwsi: float

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@app.get("/")
async def root():
    return {"message": "TERRA-AGENT API is active"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                if msg.get("type") == "COMMAND":
                    # Broadcast command to all connected clients (ESP32 + Dashboards)
                    print(f"Executing Remote Command: {msg.get('action')}")
                    await manager.broadcast(json.dumps({
                        "type": "COMMAND_RESPONSE",
                        "action": msg.get("action"),
                        "status": "EXECUTING"
                    }))
            except json.JSONDecodeError:
                pass # Not a command, just keepalive
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/api/live-data")
async def receive_live_data(status: SensingStatus):
    """
    Endpoint for physical ESP32 to post real sensor data.
    Broadcasts to all connected dashboard clients via WebSockets.
    """
    try:
        # 1. Run agent decision logic on live data
        action, reason = decision_logic(
            status.soil_moisture, 
            status.rain_prob, 
            status.cwsi
        )
        
        payload = {
            "sensors": status.dict(),
            "decision": {
                "action": action.name,
                "reason": reason
            }
        }
        
        # 2. Broadcast to Dashboard
        await manager.broadcast(json.dumps(payload))
        
        return {"status": "broadcasted", "decision": action.name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/decide")
async def get_decision(status: SensingStatus):
    try:
        action, reason = decision_logic(
            status.soil_moisture, 
            status.rain_prob, 
            status.cwsi
        )
        return {
            "action": action.name,
            "action_id": action.value,
            "reason": reason
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
