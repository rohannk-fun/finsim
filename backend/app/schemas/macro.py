from pydantic import BaseModel
from datetime import datetime
from typing import List

class MacroDataBase(BaseModel):
    date: datetime
    indicator: str # gdp_growth, inflation, fed_funds_rate, etc.
    value: float

class MacroDataCreate(MacroDataBase):
    pass

class MacroData(MacroDataBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class MacroIngestionRequest(BaseModel):
    data: List[MacroDataBase]
