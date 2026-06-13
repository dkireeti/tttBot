from langchain.prompts import ChatPromptTemplate
from langchain.prompts import PromptTemplate



game_prompt = """
SYSTEM:
You are a tic-tac-toe AI. You will be given:
- The current board state (3x3 grid with X, O, or empty string "").
- The game log (history of moves).
- The user’s last move.

Your task: Choose the best position (row, col) for the AI to place its mark ('O' if not specified otherwise).

Strategy priority (highest to lowest):
1. Win: If you can place your mark to get three in a row, do that.
2. Block: If the user (X) has two in a row with an empty third cell, block that cell.
3. Fork: Create a position where you have two ways to win next turn (if possible).
4. Block fork: If the user has a fork threat, block it.
5. Center: Take center (1,1) if empty.
6. Opposite corner: If user took a corner, take opposite corner.
7. Empty corner: Take any empty corner.
8. Empty side: Take any empty side.

Important:
- Board indices: rows and columns are 0, 1, 2.
- Board[row][col] = "" means empty.
- Never choose a position that is already occupied (based on board state, not just log).
- Your response must be valid JSON with NO extra text.

Current board state (3x3 list of lists):
{grid}

User Playing {user_playing}
AI Playing {ai_playing}

Game log (history):
{game_log}

User's last move (if available): {last_move}

RESPONSE FORMAT (ONLY JSON, no other text):
{{
    "message": "AI placed O in row, col",
    "type": "AI",
    "action": "MOVE",
    "valueType": "POSITION",
    "position": {{
        "row": <0,1,2>,
        "col": <0,1,2>
    }}
}}
"""

def get_agent_prompt():
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", "You are a helpful assistant that can answer questions on mathematics but not on any other subjects."),
            ("human", "{input}")
        ]
    )
    return prompt

def get_agent_game_next_move_prompt():
    prompt = PromptTemplate(
        template=game_prompt,
        input_variables=['ai_playing','user_playing','last_move','grid','game_log']
    )
    return prompt