import uvicorn
from agent.server.controller import getApp

app = getApp()

def start_server():
    uvicorn.run(app, host="0.0.0.0", port=8000)