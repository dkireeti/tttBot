from agent.prompts import get_agent_game_next_move_prompt
import json

if __name__ == "__main__":

    gamelog = [{"message": "Tester started the game with X", "type": "SYSTEM", "action": "START", "valueType": "VALUE", "value": "X"}, {"message": "Tester placed X in 0, 0", "type": "USER", "action": "MOVE", "valueType": "POSITION", "position": {"row": 0, "col": 0}}]
    prompt = get_agent_game_next_move_prompt().format(json_game_log=json.dumps(gamelog))
    print(prompt)