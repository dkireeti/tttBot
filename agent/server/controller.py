
import os
import json
from fastapi import FastAPI, HTTPException,Request, Response,status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.responses import RedirectResponse
from uuid import uuid4
from fastapi.staticfiles import StaticFiles
from agent.prompts import get_agent_game_next_move_prompt
from agent.llm import getStructuredRespFromLLM
from agent.chain import callChainForNextMove;


app = FastAPI(title="Tic-Tac-Toe Agent API", description="LangChain-powered Tic-Tac-Toe bot")

# Enable CORS for frontend clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def getApp():
    return app

@app.get("/")
async def root(response: Response):
    response.headers["X-API-Version"] = "1.0"
    return RedirectResponse(url="/game")

# Get absolute path to React build
FRONTEND_BUILD = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../client"))

print("Serving frontend from:", FRONTEND_BUILD)

if os.path.exists(FRONTEND_BUILD):
    # Serve static assets (JS, CSS, images)
    app.mount("/static", StaticFiles(directory=os.path.join(FRONTEND_BUILD, "static")), name="static")

@app.get("/game")
async def page():
    gamePage = FRONTEND_BUILD+"/static/index.html"
    ## /Users/deepakkandalam/workspace/tttBot/client/static/index.html
    if not os.path.exists(gamePage):
        raise HTTPException(status_code=404, detail="Game page not found in Path"+gamePage)
    return FileResponse(gamePage, media_type="text/html")


@app.post("/api/game/move")
async def make_move(req: Request, res: Response):
    try:
        ## Body to have JSON with move details, e.g. {"player": "X", "position": [0, 1]}
        game = await req.json()
        print('Server Input',game)
        
        grid = game['grid']
        game_log = game['game_log']
        last_move = game_log[len(game_log)-1]

        user_playing = game['user_playing']
        ai_playing = game['ai_playing']
        
        prompt = get_agent_game_next_move_prompt().format(ai_playing=ai_playing,user_playing=user_playing,last_move=last_move,grid=json.dumps(grid),game_log=json.dumps(game_log))
        
        print("prompt", prompt)
        
        ## print(f"\nQuery after filling blank fields: {llm_prompt}\n")
        next_move = getStructuredRespFromLLM(prompt)
        res.status_code=200
        
        return {"data":next_move,"statusCode":200}
    
    except Exception as e:
        print('Error in Exception',e)
        res.status_code=500
        return {"error":'INTERNAL_SERVER_ERROR',e:e,"statusCode":500}

