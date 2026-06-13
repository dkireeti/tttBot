from pydantic import BaseModel, Field
from enum import Enum, IntEnum

class GameType(str,Enum):
    USER='USER'
    AI='AI'
    SYSTEM='SYSTEM'

class Action(str,Enum):
    START='START'
    SELECTED='SELECTED'
    MOVE='MOVE'

class ValueType(str,Enum):
    LABEL='LABEL'
    VALUE='VALUE'
    POSITION='POSITION'

class Position(BaseModel):
    row:int = Field(description="")
    col:int = Field(description="")

class GameLog(BaseModel):
    message: str = Field(description="Message like Testing placed O in Position(0, 0)")
    type: GameType = Field(description="Always AI")
    action: Action = Field(description="Action take by AI like MOVE")
    valueType:ValueType = Field(description="Value Field Type,can be position for move,")
    position:Position = Field(description="Position in 3X3 grid from 0to2 for both x and y axis.")