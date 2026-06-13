from agent.llm import getStructuredRespFromLLM
from agent.data_def import GameLog
from agent.prompts import get_agent_game_next_move_prompt

dynamic_prompt = get_agent_game_next_move_prompt();

chain = dynamic_prompt|getStructuredRespFromLLM

def callChainForNextMove(gamelog):
    try:
        result = chain.invoke({"json_game_log":gamelog})
        # print(result.sentiment) # Output: 'negative' or 'mixed' (based on interpretation)
        # print(result.score)    # Output: 6
        # Convert the structure back to a pure JSON string/dictionary
        json_output = result.model_dump()
        return json_output
    except:

        print('Error in calling chain',)