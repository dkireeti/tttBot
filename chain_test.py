from agent.chain import callChainForNextMove

if __name__ == "__main__":

    gamelog = [{"message": "Tester started the game with X", "type": "SYSTEM", "action": "START", "valueType": "VALUE", "value": "X"}, {"message": "Tester placed X in 0, 0", "type": "USER", "action": "MOVE", "valueType": "POSITION", "position": {"row": 0, "col": 0}}]
    prompt = callChainForNextMove(gamelog);
    print(prompt)