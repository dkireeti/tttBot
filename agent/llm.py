import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from agent.data_def import GameLog
from langchain.output_parsers import PydanticOutputParser
load_dotenv()

llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GEMINI_API_KEY"),
            temperature=0.7,
        )

def callLLM(prompt):
    response = llm.invoke(prompt)
    return response.content


def getStructuredRespFromLLM(prompt):
    # Force the model to conform strictly to the Pydantic structure
    parser = PydanticOutputParser(pydantic_object=GameLog)
    _raw = callLLM(prompt)
    print(_raw)
    try:
        parsed = parser.parse(_raw)
        return parsed
    except Exception:
        return _raw